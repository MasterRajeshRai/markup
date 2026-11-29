import { Metadata } from 'next';
import LoginPageWrapper from '../login/page';

export const metadata: Metadata = {
  title: 'Markup CMS — Secure Administrative Portal',
  description: 'Editorial control plane and content management system.',
};

export default function AppPage() {
  return <LoginPageWrapper />;
}
