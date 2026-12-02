import type { Metadata } from 'next';
import { ClassForm } from '@/components/classes/class-form';

export const metadata: Metadata = { title: 'Add Class · School Portal' };

export default function NewClassPage() {
  return <ClassForm />;
}
