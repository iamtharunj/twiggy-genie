import type { Metadata } from 'next';
import { Group } from '../../../components/Group';

export const metadata: Metadata = { title: 'Group order · Twiggy Genie', description: 'Add your dish to a friend’s order.', robots: { index: false }, referrer: 'no-referrer' };

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  return <Group code={(await params).code} />;
}
