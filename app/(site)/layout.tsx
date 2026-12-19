import { Assistant } from "@/components/assistant";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <Assistant />
    </>
  );
}
