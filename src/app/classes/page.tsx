import type { Metadata } from 'next';
import { ClassList } from '@/components/classes/class-list';

export const metadata: Metadata = { title: 'Classes · School Admin' };

export default function ClassesPage() {
  return <ClassList />;
}
