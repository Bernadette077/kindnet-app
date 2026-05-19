import Navbar from "@/components/ui/(SocialApp)/Navbar";
import { ToastProvider } from '@/components/ui/(SocialApp)/ToastContext'; // Import your provider

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section>
      {/* Wrap everything in the provider so the toast can appear over the navbar and feed */}
      <ToastProvider>
        <Navbar /> 
        <main>{children}</main>
      </ToastProvider>
    </section>
  );
}