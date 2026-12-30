// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// CommerceGuide: the user guides of Enroll and the eCommerce Store.
// Links inside the guide stay relative to the site root; `site` below is used only for canonical links, og:url and the sitemap.
export default defineConfig({
	// CG-I: the guide's address on production: canonical links, og:url and the sitemap.
	site: 'https://guide.saleswim.com',
	integrations: [
		starlight({
			title: 'eCommerce Guide',
			description: 'How to sign up with Enroll and run your eCommerce Store: every screen, with examples.',
			logo: { src: './src/assets/logo.svg' },
			favicon: '/favicon.svg',
			customCss: ['./src/styles/guide.css'],
			// CG-H: the home page's hero (only the home page has a hero).
			// CG-I: the head with the share picture and JSON-LD.
			components: { Hero: './src/components/HomeHero.astro', Head: './src/components/SeoHead.astro' },
			lastUpdated: false,
			pagination: true,
			tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
			sidebar: [
				{
					label: 'Start here',
					items: [
						{ label: 'Get started in 5 steps', slug: 'get-started' },
						{ label: 'Guides by role', items: [{ autogenerate: { directory: 'roles' } }] },
					],
				},
				{
					label: 'Enroll',
					items: [
						{ label: 'About Enroll', slug: 'enroll' },
						{ label: 'Sign up and open a store', items: [{ autogenerate: { directory: 'enroll/sign-up' } }] },
						{ label: 'Your account and stores', items: [{ autogenerate: { directory: 'enroll/account' } }] },
						// The Enroll team (control panel) pages are drafts: no super admin content in the guide.
					],
				},
				{
					label: 'eCommerce Store',
					items: [
						{ label: 'About the eCommerce Store', slug: 'store' },
						{ label: 'Common tasks', slug: 'store/common-tasks' },
						{ label: 'Getting in', items: [{ autogenerate: { directory: 'store/getting-in' } }] },
						{ label: 'Home', items: [{ autogenerate: { directory: 'store/home' } }] },
						{ label: 'Catalog', items: [{ autogenerate: { directory: 'store/catalog' } }] },
						{ label: 'Inventory', items: [{ autogenerate: { directory: 'store/inventory' } }] },
						{ label: 'Warehouse', items: [{ autogenerate: { directory: 'store/warehouse' } }] },
						{ label: 'Sales', items: [{ autogenerate: { directory: 'store/sales' } }] },
						{ label: 'Customers', items: [{ autogenerate: { directory: 'store/customers' } }] },
						{ label: 'B2B', items: [{ autogenerate: { directory: 'store/b2b' } }] },
						{ label: 'Approvals', items: [{ autogenerate: { directory: 'store/approvals' } }] },
						{ label: 'Point of sale', items: [{ autogenerate: { directory: 'store/pos' } }] },
						{ label: 'Notifications and automations', items: [{ autogenerate: { directory: 'store/notifications' } }] },
						{ label: 'Shop assistant', items: [{ autogenerate: { directory: 'store/assistant' } }] },
						{ label: 'Pricing and tax', items: [{ autogenerate: { directory: 'store/pricing-tax' } }] },
						{ label: 'Promotions and marketing', items: [{ autogenerate: { directory: 'store/promotions-marketing' } }] },
						{ label: 'Content and design', items: [{ autogenerate: { directory: 'store/content' } }] },
						{ label: 'Reports', items: [{ autogenerate: { directory: 'store/reports' } }] },
						{ label: 'Purchasing', items: [{ autogenerate: { directory: 'store/purchasing' } }] },
						{ label: 'Integrations hub', items: [{ autogenerate: { directory: 'store/integrations-hub' } }] },
						{ label: 'Settings and team', items: [{ autogenerate: { directory: 'store/settings' } }] },
					],
				},
				{
					label: 'Help',
					items: [
						{ label: 'Glossary', slug: 'help/glossary' },
						{ label: 'Questions and problems', slug: 'help/faq' },
						{ label: "What's new", slug: 'help/whats-new' },
					],
				},
			],
		}),
	],
});
