import { redirect } from 'next/navigation';

// Root redirects to the schedule view
export default function Home() {
  redirect('/schedule');
}
