import React from 'react';
import { useCatalog } from '../context/CatalogContext';
import { digitsOnly } from '../utils/siteSettings';

// Fallback only; the live address/email/phone come from Site Settings in the admin portal.
const DEFAULT_ADDRESS = '189 Korang Road, Sector I-10/3, Islamabad';
const SITE_URL = 'https://conutandco.com/';

export const POLICY_LINKS = [
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms & Conditions' },
  { id: 'refund', label: 'Refund, Cancellation & Exchange' },
  { id: 'contact', label: 'Contact Information' },
];

const privacy = {
  title: 'Privacy Policy',
  intro:
    'This Privacy Policy describes how your personal information is collected, used, and shared when you visit or make a purchase from conutandco.com.',
  sections: [
    {
      h: 'What personal information we collect',
      p: [
        'When you visit the Site, we automatically collect certain information about your device, including information about your web browser, IP address, time zone, and some of the cookies that are installed on your device.',
        'Additionally, as you browse the Site, we collect information about the individual web pages or products that you view, what websites or search terms referred you to the Site, and information about how you interact with the Site. We refer to this automatically collected information as "Device Information".',
        'We collect Device Information using the following technologies:',
      ],
      ul: [
        'Cookies and similar browser storage: data files placed on your device or computer, which may include an anonymous unique identifier. We use them to remember your shopping cart.',
        'Log files: these track actions occurring on the Site and collect data including your IP address, browser type, Internet service provider, referring/exit pages, and date/time stamps.',
      ],
      after: [
        'When you place an order, or attempt to place one, through the Site, we also collect your name, delivery address, phone number, WhatsApp number, email address (if you provide one), the products you ordered, any order notes, and your chosen payment method (Cash on Delivery or Bank Transfer). This is called "Order Information". We do not collect or store credit or debit card numbers on this Site.',
        'In this Privacy Policy, "Personal Information" means both Device Information and Order Information.',
      ],
    },
    {
      h: 'How we use your personal information',
      p: [
        'We use the Order Information that we collect generally to fulfil any orders placed through the Site, including arranging shipping, confirming your order with you (by phone or WhatsApp), verifying payment, and providing you with invoices and/or order confirmations.',
        'Additionally, we use this Order Information to:',
      ],
      ul: [
        'Communicate with you.',
        'Screen our orders for potential risk or fraud.',
        'When in line with the preferences you have shared with us, provide you with information or advertising relating to our products or services.',
      ],
      after: [
        'We use the Device Information that we collect to help us screen for potential risk and fraud (in particular, your IP address), and more generally to improve and optimise our Site.',
      ],
    },
    {
      h: 'Sharing your personal information',
      p: [
        'We share your Personal Information with third parties only to the extent needed to use it as described above, for example courier and delivery companies who deliver your order, and our hosting providers who keep the Site running.',
        'We may use analytics tools, such as Google Analytics, to understand how our customers use conutandco.com. If we do, these tools are used in line with their own privacy policies.',
        'Finally, we may also share your Personal Information to comply with applicable laws and regulations, to respond to a subpoena, search warrant or other lawful request for information we receive, or to otherwise protect our rights.',
      ],
    },
    {
      h: 'Behavioural advertising',
      p: [
        'We may use your Personal Information to provide you with targeted advertisements or marketing communications we believe may be of interest to you. You can opt out of targeted advertising through the settings of the services involved, for example:',
      ],
      ul: [
        'Facebook: https://www.facebook.com/settings/?tab=ads',
        'Google: https://www.google.com/settings/ads/anonymous',
      ],
    },
    {
      h: 'Data retention',
      p: [
        'When you place an order through the Site, we will maintain your Order Information for our records unless and until you ask us to delete this information.',
      ],
    },
    {
      h: 'Changes',
      p: [
        'We may update this Privacy Policy from time to time in order to reflect, for example, changes to our practices or for other operational, legal or regulatory reasons.',
      ],
    },
  ],
};

const terms = {
  title: 'Terms & Conditions',
  intro:
    'Welcome to co nut & co. These Terms and Conditions govern your use of our website and the purchase of products through our online store. By accessing our website, placing an order, or purchasing any product, you agree to follow these Terms and Conditions. If you do not agree, please do not use our website.',
  sections: [
    {
      h: 'Our products',
      p: ['We offer a variety of dry fruits, nuts, seeds, dates, dried berries, and related food products.'],
      ul: [
        'We make every effort to display accurate product descriptions, images, weights, and prices.',
        'Actual product appearance, colour, size, and texture may vary due to natural differences.',
        'Product availability may change without prior notice.',
        'All products are subject to availability.',
      ],
    },
    {
      h: 'Product quality and food safety',
      ul: [
        'We aim to provide fresh, properly packed, and quality-checked products.',
        'Products should be stored according to the storage instructions provided on their packaging.',
        'Customers should check product packaging, expiry dates, and ingredients before consumption.',
        'Customers must review allergen information before purchasing or consuming products.',
        'We are not responsible for damage caused by improper storage or handling after delivery.',
      ],
    },
    {
      h: 'Pricing and payments',
      ul: [
        'All product prices are displayed on our website in the applicable currency.',
        'Prices may change without prior notice.',
        'Delivery charges, taxes, or other applicable fees will be displayed during checkout.',
        'Orders will be processed after successful payment confirmation or confirmation of an accepted cash-on-delivery order.',
        'We reserve the right to cancel orders involving incorrect pricing or payment issues.',
      ],
    },
    {
      h: 'Order placement and confirmation',
      ul: [
        'Customers must provide accurate contact, billing, and delivery information.',
        'An order confirmation does not guarantee acceptance if the product is unavailable.',
        'We reserve the right to reject or cancel suspicious, duplicate, or incomplete orders.',
        'Customers may be contacted to verify order details before dispatch.',
      ],
    },
    {
      h: 'Shipping and delivery',
      ul: [
        'Orders will be delivered to the address provided by the customer.',
        'Estimated delivery times may vary depending on the delivery location and courier service.',
        'Delivery delays may occur due to weather, public holidays, courier issues, or other circumstances beyond our control.',
        'Customers are responsible for providing a complete and correct delivery address.',
        'Additional delivery charges may apply to remote locations or special delivery requests.',
      ],
    },
    {
      h: 'Cancellation policy',
      ul: [
        'Customers may request order cancellation before the order is dispatched.',
        'Once an order has been dispatched, cancellation may not be possible.',
        'We reserve the right to cancel orders due to stock shortages, incorrect pricing, payment issues, or unforeseen circumstances.',
        'Any eligible refund will be processed according to our Refund Policy.',
      ],
    },
    {
      h: 'Returns and refunds',
      ul: [
        'Due to the food safety and hygiene nature of our products, opened or consumed food items generally cannot be returned.',
        'Customers should report damaged, incorrect, expired, or defective products within 24 hours of delivery.',
        'Customers may be required to provide photographs or other evidence of the issue.',
        'Approved cases may qualify for a replacement, refund, or store credit.',
        'Refunds will be processed through the original payment method where possible.',
      ],
    },
    {
      h: 'Allergen and nutrition information',
      ul: [
        'Our products may contain or come into contact with common allergens, including peanuts, tree nuts, sesame, and other ingredients.',
        'Customers are responsible for reviewing product ingredients and allergen information before purchasing.',
        'Nutritional information, where provided, is intended as general guidance and may vary between batches.',
        'Our products are not intended to diagnose, treat, cure, or prevent any medical condition.',
      ],
    },
    {
      h: 'Customer responsibilities',
      p: ['Customers agree to:'],
      ul: [
        'Provide accurate and complete information when placing orders.',
        'Use the website for lawful purposes only.',
        'Not misuse, damage, or interfere with the website.',
        'Not attempt unauthorised access to our systems.',
        'Follow the instructions provided for product storage and handling.',
      ],
    },
    {
      h: 'Intellectual property',
      p: [
        'All website content, including logos, product images, descriptions, designs, graphics, and text, belongs to CO NUT & CO or its respective owners.',
        'No content may be copied, reproduced, distributed, or used commercially without prior written permission.',
      ],
    },
    {
      h: 'Limitation of liability',
      p: ['We are not responsible for losses or damages resulting from:'],
      ul: [
        'Incorrect delivery information provided by customers.',
        'Improper storage or handling of products after delivery.',
        'Delays caused by third-party courier services.',
        'Website interruptions or technical issues beyond our reasonable control.',
        'Unauthorised use of customer accounts.',
      ],
      after: ['Nothing in these Terms excludes any liability that cannot legally be excluded under applicable law.'],
    },
    {
      h: 'Privacy and customer information',
      p: [
        'We respect customer privacy and handle personal information according to our Privacy Policy. Customer information may be used for order processing, delivery, customer support, payment verification, and other legitimate business purposes.',
      ],
    },
    {
      h: 'Third-party services',
      p: [
        'Our website may use third-party services such as payment gateways, delivery companies, and analytical tools. We are not responsible for the independent policies or actions of these service providers.',
      ],
    },
    {
      h: 'Changes to Terms and Conditions',
      p: [
        'We reserve the right to update or modify these Terms and Conditions at any time. Changes will become effective once published on our website. Customers are encouraged to review this page periodically.',
      ],
    },
    {
      h: 'Governing law',
      p: [
        'These Terms and Conditions shall be governed by the applicable laws of Pakistan. Any disputes shall be handled by the competent courts or authorities having jurisdiction under applicable law.',
      ],
    },
  ],
};

const refund = {
  title: 'Refund, Cancellation & Exchange Policy',
  intro:
    'At co nut & co, we aim to provide fresh, high-quality dry fruits and a satisfactory shopping experience. If you receive a damaged, incorrect, expired, or defective product, you may request a refund or exchange under the conditions mentioned below.',
  sections: [
    {
      h: 'Eligible conditions for refund or exchange',
      p: ['Customers may request a refund or exchange in the following situations:'],
      ul: [
        'The product received is damaged or spoiled.',
        'The product is expired or unfit for consumption at the time of delivery.',
        'The customer receives a product different from what was ordered.',
        'The package is damaged, tampered with, or improperly sealed upon delivery.',
        'The delivered quantity does not match the quantity purchased.',
      ],
    },
    {
      h: 'Non-eligible conditions',
      p: ['Refunds and exchanges will generally not be accepted in the following situations:'],
      ul: [
        'The product has been opened, consumed, or partially used, except where a quality or safety issue is reported.',
        'The product has been damaged due to improper storage or handling by the customer.',
        'The customer changes their mind after receiving the order.',
        'The customer provides incorrect delivery information.',
        'The request is submitted after the permitted complaint period, except where required by law.',
      ],
    },
    {
      h: 'Refund process',
      p: ['Customers can request a refund by following these steps:'],
      ol: [
        'Submit a complaint: contact our customer support team within 24 hours of receiving the order.',
        'Provide required information: your order number, name and contact number, the reason for requesting a refund, and clear photographs or videos of the affected product and packaging.',
        'Verification: our team will review the complaint and may request additional information.',
        'Refund approval: if the complaint is approved, the customer will be informed about the refund amount and processing method.',
        'Refund processing: approved refunds will be processed through the original payment method or another mutually agreed payment method within 5–10 business days.',
      ],
    },
    {
      h: 'Exchange process',
      p: [
        'Customers may request an exchange if they receive a damaged, incorrect, expired, or defective product. The exchange process is as follows:',
      ],
      ol: [
        'Contact customer support within 24 hours of delivery.',
        'Provide your order number and photographs or videos showing the issue.',
        'Our team will verify the complaint.',
        'Once approved, we will arrange a replacement product, subject to availability.',
        "The replacement will be dispatched to the customer's address.",
      ],
      after: ['Any return or replacement collection arrangements will be communicated by our customer support team.'],
    },
    {
      h: 'Return conditions',
      ul: [
        'Products must be returned in their original packaging wherever possible.',
        'Customers should not consume products suspected of being spoiled or unsafe.',
        'Products reported as damaged or defective may be inspected before approval.',
        'We will arrange or reimburse reasonable return delivery costs where the issue is confirmed to be our responsibility, subject to applicable law.',
      ],
    },
    {
      h: 'Refund and exchange timeline',
      ul: [
        'Complaint submission: within 24 hours of delivery.',
        'Complaint review: 2–3 business days.',
        'Exchange dispatch: generally within 3–5 business days after approval.',
        'Refund processing: generally within 5–10 business days after approval.',
      ],
      after: [
        'Actual timelines may vary depending on payment providers, courier services, and product availability.',
      ],
    },
    {
      h: 'Cancellation and refund',
      p: [
        'Orders may be cancelled before dispatch. If payment has already been received, eligible refunds will be processed after cancellation approval.',
        'Orders that have already been dispatched may not qualify for cancellation.',
      ],
    },
  ],
};

const POLICIES = { privacy, terms, refund };

const Block = ({ s }) => (
  <section className="space-y-3">
    <h2 className="font-display text-xl font-bold text-forest-green">{s.h}</h2>
    {s.p?.map((t, i) => (
      <p key={`p${i}`} className="text-sm leading-relaxed text-slate-700">{t}</p>
    ))}
    {s.ul && (
      <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed text-slate-700">
        {s.ul.map((t, i) => <li key={i} className="break-words">{t}</li>)}
      </ul>
    )}
    {s.ol && (
      <ol className="list-decimal pl-5 space-y-1.5 text-sm leading-relaxed text-slate-700">
        {s.ol.map((t, i) => <li key={i}>{t}</li>)}
      </ol>
    )}
    {s.after?.map((t, i) => (
      <p key={`a${i}`} className="text-sm leading-relaxed text-slate-700">{t}</p>
    ))}
  </section>
);

const ContactBlock = () => {
  const { settings } = useCatalog();
  const address = settings.addressText || DEFAULT_ADDRESS;
  return (
    <section className="space-y-3">
      <h2 className="font-display text-xl font-bold text-forest-green">Contact information</h2>
      <p className="text-sm leading-relaxed text-slate-700">
        For bookings, assistance, refund, exchange, or product-related complaints, please contact us:
      </p>
      <ul className="space-y-2 text-sm text-slate-700">
        {settings.email && (
          <li><strong>Email:</strong> <a className="underline" href={`mailto:${settings.email}`}>{settings.email}</a></li>
        )}
        {settings.phone && (
          <li><strong>Phone:</strong> <a className="underline" href={`tel:+${digitsOnly(settings.phone)}`}>{settings.phone}</a></li>
        )}
        <li><strong>Business address:</strong> {address}</li>
        <li><strong>Website:</strong> <a className="underline" href={SITE_URL}>{SITE_URL}</a></li>
      </ul>
    </section>
  );
};

const Policies = ({ policy = 'privacy', onNavigate }) => {
  const doc = POLICIES[policy];
  const isContact = policy === 'contact';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <nav className="flex flex-wrap gap-2 mb-8" aria-label="Policies">
        {POLICY_LINKS.map((l) => (
          <button
            key={l.id}
            onClick={() => onNavigate({ view: 'policy', policy: l.id })}
            className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-colors ${
              policy === l.id
                ? 'bg-forest-green text-white border-forest-green'
                : 'border-forest-green/40 text-forest-green hover:bg-forest-green/10'
            }`}
          >
            {l.label}
          </button>
        ))}
      </nav>

      <h1 className="font-display text-3xl font-extrabold text-forest-green mb-4">
        {isContact ? 'Contact Information' : doc?.title}
      </h1>

      <div className="space-y-8">
        {isContact ? (
          <ContactBlock />
        ) : (
          <>
            <p className="text-sm leading-relaxed text-slate-700">{doc.intro}</p>
            {doc.sections.map((s) => <Block key={s.h} s={s} />)}
            <ContactBlock />
          </>
        )}
      </div>
    </div>
  );
};

export default Policies;
