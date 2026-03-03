import Navbar from "@/components/ui/(SocialApp)/Navbar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section>
      <Navbar /> 
      {/* This 'children' is where your feeds/page.tsx content will inject */}
      <main>{children}</main>
    </section>
  );
}