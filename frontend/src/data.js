export const initialArticles = [
    {
        id: '1',
        title: 'How to request Paid Time Off (PTO)',
        category: 'HR',
        content: 'To request PTO, log into the Workday portal. Navigate to "Time Off" > "Request Time Off". Select your dates on the calendar and submit. Your manager will receive a notification to approve it.'
    },
    {
        id: '2',
        title: 'Resetting your VPN Password',
        category: 'IT',
        content: 'If you are locked out of the VPN, go to https://myaccount.company.internal. Click on "Reset VPN Password". You will need to authenticate using your Duo Mobile app. Once authenticated, you can set a new password.'
    },
    {
        id: '3',
        title: 'Ordering new IT equipment',
        category: 'IT',
        content: 'To order a new laptop, monitor, or accessories, you must first get written approval from your direct manager. Once approved, open an IT ticket and attach the approval. Standard issue laptops are MacBook Pro 14" or Lenovo ThinkPad T14.'
    },
    {
        id: '4',
        title: 'Office Hours and Building Access',
        category: 'General',
        content: 'The main office is open from 8:00 AM to 6:00 PM, Monday through Friday. You must use your employee badge to enter the building. If you lose your badge, report it to building security immediately at security@company.internal.'
    }
];

export const initialTickets = [
    {
        id: 'TKT-001',
        title: 'Need access to AWS Production',
        description: 'I need read-only access to the production database for debugging an ongoing incident.',
        status: 'Open',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
    }
];
