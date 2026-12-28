/**
 * The questions on the Support page. English is the i18n key; Korean is in libs/i18n/ko.json.
 * Every answer describes what the code does today: change it here when the behaviour changes.
 */
import { msg } from '../i18n';

export interface FaqGroup {
  id: string;
  title: string;
  items: Array<{ id: string; q: string; a: string }>;
}

export const FAQ: FaqGroup[] = [
  {
    id: 'start',
    title: msg('The basics'),
    items: [
      {
        id: 'what',
        q: msg('What is SME Connect?'),
        a: msg('A marketplace for business services. A company posts a request, providers send quotes, and the accepted quote becomes an order that both sides follow until it is completed. It is a portfolio project, and the sample companies on it are invented.'),
      },
      {
        id: 'post',
        q: msg('How do I post a request?'),
        a: msg('Sign up as a buyer, create your company profile, then open "Post a job". Give a title, a description, a category, your budget, a deadline and the urgency. You can publish it at once or save it as a draft. You cannot have two open requests with the same title.'),
      },
      {
        id: 'who',
        q: msg('Who built SME Connect?'),
        a: msg('It is a solo portfolio project by Azamat Abdulazizov, a junior full-stack developer.'),
      },
    ],
  },
  {
    id: 'quotes',
    title: msg('Quotes and orders'),
    items: [
      {
        id: 'quotes',
        q: msg('How do quotes work?'),
        a: msg('A provider with a company profile can send one quote to an open request, with a price, a message and a valid-until date. While it is waiting, the provider can change or delete it. After its date it expires; a quote without a date expires after 14 days.'),
      },
      {
        id: 'accept',
        q: msg('How do I compare and accept a quote?'),
        a: msg('Open your request and view its quotes. Compare the price, the message, the valid-until date and the provider profile. Accepting one quote creates an order and rejects the other waiting quotes. Payment is arranged outside the app.'),
      },
      {
        id: 'order',
        q: msg('What happens after I accept a quote?'),
        a: msg('The order starts as New. The provider starts the work and later marks it as delivered, and the buyer confirms it is completed. A buyer can cancel an order only while it is New. After a completed order, the buyer can rate the provider.'),
      },
      {
        id: 'chat',
        q: msg('How does chat work?'),
        a: msg('Each quote has its own private conversation between the buyer and that provider, and the order keeps it. New messages can be sent while the quote is waiting or accepted, up to 1,000 characters each. The chat takes text only, not files. The separate support chat bubble is a Chatbase assistant.'),
      },
    ],
  },
  {
    id: 'demo',
    title: msg('The demo and the AI assistant'),
    items: [
      {
        id: 'demo',
        q: msg('How does the demo work?'),
        a: msg('"Try as buyer" or "Try as provider" gives you a private practice account with sample data. The bar at the bottom switches between the buyer and the provider side. A demo lasts 1 hour; each change you make adds 30 minutes, up to 3 hours in total. Then its data is deleted. Demo accounts cannot upload files or change the password.'),
      },
      {
        id: 'ai',
        q: msg('What does the AI request assistant do?'),
        a: msg('You describe the job in your own words (English or Korean), and it suggests values for the request form and up to three providers. It never posts anything for you. The server checks every suggested field again, but the AI can still be wrong, so check before you publish.'),
      },
      {
        id: 'ai-limits',
        q: msg('What are the limits of the AI assistant?'),
        a: msg('Up to 1,000 characters per description and 10 requests per hour for each account. A demo includes 5 AI fills, and all demo visitors share 20 requests per hour. If the limit is reached, you can fill the form yourself.'),
      },
    ],
  },
  {
    id: 'account',
    title: msg('Files, language and privacy'),
    items: [
      {
        id: 'files',
        q: msg('Which files and images can I upload?'),
        a: msg('Profile pictures and company logos: JPG, PNG or WebP, up to 5 MB. The server checks the file contents, not only its name, and stores images on Cloudinary. There are no file attachments on requests, quotes or messages.'),
      },
      {
        id: 'language',
        q: msg('Which languages are available?'),
        a: msg('English and Korean; switch with the flag at the top. Text that people write themselves is shown as they wrote it. Prices are in US dollars.'),
      },
      {
        id: 'privacy',
        q: msg('What data do you keep?'),
        a: msg('Your account and company details, your requests, quotes, orders, messages, ratings and support messages. Passwords are stored only as hashes. The database is on MongoDB Atlas, images are on Cloudinary, the text you give the AI assistant is sent to Google Gemini (we do not store it), and the support chat bubble is run by Chatbase. There are no security certifications.'),
      },
      {
        id: 'delete',
        q: msg('How can I ask for my data to be removed?'),
        a: msg('There is no delete-account button yet. Send a request with the contact form on this page.'),
      },
    ],
  },
];
