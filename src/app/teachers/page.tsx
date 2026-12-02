import type { Metadata } from 'next';
import { TeacherList } from '@/components/teachers/teacher-list';

export const metadata: Metadata = { title: 'Teachers · School Portal' };

export default function TeachersPage() {
  return <TeacherList />;
}
