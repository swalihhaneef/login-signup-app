import Image from "next/image";
import Sidebar from '@/components/sidebar/Sidebar'
import Dashboard from '@/components/Dashboard'
export default function Home() {
  return (
    <div className="flex gap-10 relative">
      <Sidebar />
      <Dashboard />
    </div>
  );
}
