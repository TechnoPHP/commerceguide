<?php
declare(strict_types=1);

/**
 * CommerceGuide helper that runs inside the LOCAL Enroll (its own settings and database), so no secret
 * ever leaves Enroll's process or appears on screen.
 *
 *   php enroll-helper.php <enroll root> bucket-create <name>     a PRIVATE bucket with Enroll's S3 key
 *   php enroll-helper.php <enroll root> setting-get              the bucket name and region (not secrets)
 *   php enroll-helper.php <enroll root> setting-set <bucket> [region]
 *   php enroll-helper.php <enroll root> hosts                    the store app's registry host, and whether it is configured
 *   php enroll-helper.php <enroll root> owner-key <email>         the account key (uuid) of a demo owner: the staff
 *                                                                "create for a client" address and the Stores filter
 *                                                                need it (store app CR-37: no ids in URLs)
 *   php enroll-helper.php <enroll root> demo-no-charge <email>   CR-09: the demo owner's team-made store gets its
 *                                                                first invoice paid with no charge, as new ones are
 *   php enroll-helper.php <enroll root> staff-login              JSON {email,password}: a NEW random password
 *                                                                for guide.staff@example.com (super-admin);
 *                                                                read only by enroll-staff.mjs through a pipe
 *
 * It refuses to run unless Enroll is in debug mode (a local install).
 */

use Aws\S3\S3Client;
use Cake\Core\Configure;
use Cake\I18n\DateTime;
use Cake\ORM\TableRegistry;
use App\Service\Settings\SettingsResolver;

[$self, $root, $command] = $argv + [null, null, null];
if (!$root || !is_file($root . '/config/bootstrap.php')) {
    fwrite(STDERR, "Usage: php enroll-helper.php <enroll root> <command>\n");
    exit(2);
}
chdir($root);
require $root . '/vendor/autoload.php';
require $root . '/config/bootstrap.php';

if (!Configure::read('debug')) {
    fwrite(STDERR, "Refusing: Enroll is not in debug mode, so this may not be a local install.\n");
    exit(3);
}

$settings = TableRegistry::getTableLocator()->get('SystemSettings');

switch ($command) {
    case 'setting-get':
        $c = SettingsResolver::resolve(['aws.s3_bucket' => ['Aws.s3.bucket', ''], 'aws.s3_region' => ['Aws.s3.region', 'us-east-1']]);
        $row = $settings->getValue('aws.s3_bucket');
        echo json_encode(['bucket' => $c['aws.s3_bucket'], 'region' => $c['aws.s3_region'], 'bucket_in_database' => $row !== null && $row !== '']), "\n";
        break;

    case 'setting-set':
        $bucket = (string)($argv[3] ?? '');
        if (!preg_match('/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/', $bucket)) {
            fwrite(STDERR, "Not a bucket name: {$bucket}\n");
            exit(2);
        }
        $settings->setValue('aws.s3_bucket', $bucket);
        if (!empty($argv[4])) {
            $settings->setValue('aws.s3_region', (string)$argv[4]);
        }
        echo "bucket set to {$bucket}\n";
        break;

    case 'bucket-create':
        $name = (string)($argv[3] ?? '');
        if (!preg_match('/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/', $name)) {
            fwrite(STDERR, "Not a bucket name: {$name}\n");
            exit(2);
        }
        $c = SettingsResolver::resolve([
            'aws.s3_key' => ['Aws.s3.key', ''], 'aws.s3_secret' => ['Aws.s3.secret', ''], 'aws.s3_region' => ['Aws.s3.region', 'us-east-1'],
        ]);
        $c = ['key' => $c['aws.s3_key'], 'secret' => $c['aws.s3_secret'], 'region' => $c['aws.s3_region']];
        if ($c['key'] === '' || $c['secret'] === '') {
            fwrite(STDERR, "Enroll has no S3 key configured.\n");
            exit(4);
        }
        $s3 = new S3Client(['version' => 'latest', 'region' => $c['region'], 'credentials' => ['key' => $c['key'], 'secret' => $c['secret']]]);
        $params = ['Bucket' => $name, 'ObjectOwnership' => 'BucketOwnerEnforced'];
        if ($c['region'] !== 'us-east-1') {
            $params['CreateBucketConfiguration'] = ['LocationConstraint' => $c['region']];
        }
        try {
            $s3->createBucket($params);
            $s3->waitUntil('BucketExists', ['Bucket' => $name]);
            $s3->putPublicAccessBlock(['Bucket' => $name, 'PublicAccessBlockConfiguration' => [
                'BlockPublicAcls' => true, 'IgnorePublicAcls' => true, 'BlockPublicPolicy' => true, 'RestrictPublicBuckets' => true,
            ]]);
        } catch (\Aws\Exception\AwsException $e) {
            fwrite(STDERR, 'S3 refused: ' . ($e->getAwsErrorCode() ?: 'error') . ' - ' . ($e->getAwsErrorMessage() ?: 'no message') . "\n");
            exit(5);
        }
        echo "created private bucket {$name} in {$c['region']}\n";
        break;

    case 'hosts':
        // Only the host names the setup talks to (no paths, keys or secrets), to check they are local.
        $host = fn (string $url) => (string)(parse_url($url, PHP_URL_HOST) ?: '(not set)');
        echo json_encode([
            'registry' => $host((string)Configure::read('Ecommerce.registry.url', '')),
            'registry_configured' => \App\Service\Registry\EcommerceRegistryClient::fromConfig() !== null,
        ]), "\n";
        break;

    case 'owner-key':
        $email = (string)($argv[3] ?? '');
        if (!preg_match('/^asha\.owner(\+[a-z0-9]+)?@example\.com$/', $email)) {
            fwrite(STDERR, "Only the guide's demo owners: {$email}\n");
            exit(2);
        }
        $user = TableRegistry::getTableLocator()->get('Users')->find()->where(['email' => $email])->first();
        if (!$user) {
            fwrite(STDERR, "No such owner: {$email}\n");
            exit(4);
        }
        echo $user->uuid, "\n";
        break;

    case 'demo-no-charge':
        // CR-09 (Q1 (b)): a store the team creates with no charge has its first invoice paid in full. The
        // demo store was made before that fix, so its first invoice is brought in line, once.
        $email = (string)($argv[3] ?? '');
        if (!preg_match('/^asha\.owner(\+[a-z0-9]+)?@example\.com$/', $email)) {
            fwrite(STDERR, "Only the guide's demo owners: {$email}\n");
            exit(2);
        }
        $tables = TableRegistry::getTableLocator();
        $user = $tables->get('Users')->find()->where(['email' => $email])->firstOrFail();
        $sessions = $tables->get('OnboardingSessions')->find()->where(['user_id' => $user->id, 'store_id IS NOT' => null])->all();
        foreach ($sessions as $session) {
            if (($session->payment['status'] ?? null) !== 'admin_confirmed') {
                continue;
            }
            $Invoices = $tables->get('Invoices');
            $first = $Invoices->find()->where(['store_id' => $session->store_id])->orderBy(['id' => 'ASC'])->first();
            if ($first === null || $first->status !== 'open') {
                echo "store {$session->store_id}: nothing to change\n";
                continue;
            }
            $first->status = 'paid';
            $first->amount_paid = $first->total;
            $first->amount_due = 0;
            $first->paid_at = $first->created_at ?? DateTime::now();
            $first->payment_gateway = 'none';
            $first->payment_method = \App\Service\StoreProvisioningService::ADMIN_NO_CHARGE;
            $Invoices->saveOrFail($first);
            echo "store {$session->store_id}: invoice {$first->invoice_number} marked paid (no charge)\n";
        }
        break;

    case 'staff-login':
        $Users = TableRegistry::getTableLocator()->get('Users');
        $role = TableRegistry::getTableLocator()->get('Roles')->find()->where(['name' => 'super-admin'])->firstOrFail();
        $email = 'guide.staff@example.com';
        $password = bin2hex(random_bytes(18));
        $user = $Users->find()->where(['email' => $email])->first()
            ?? $Users->newEntity(['first_name' => 'Guide', 'last_name' => 'Staff', 'email' => $email, 'role_id' => $role->id]);
        $user->role_id = $role->id;
        $user->status = 'active';
        $user->email_verified_at ??= DateTime::now();
        $user->password = $password;
        $Users->saveOrFail($user);
        echo json_encode(['email' => $email, 'password' => $password]);
        break;

    default:
        fwrite(STDERR, "Unknown command: {$command}\n");
        exit(2);
}
