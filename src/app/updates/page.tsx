import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, User, Calendar, BookOpen } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Exam Prep Updates & Mindset - SCOREVAULT",
  description: "Stay ahead with the latest competitive exam updates and the 'Millionaire Mindset' for student success.",
};

const POSTS = [
  {
    id: 1,
    title: "100 Ways to Millionaire: Integrating Wealth Mindset with Exam Prep",
    excerpt: "Success in exams like UPSC and SSC is 80% mindset. Learn how high-performance habits can lead to both academic and financial success.",
    author: "Dhruv",
    date: "March 18, 2026",
    category: "Mindset",
  },
  {
    id: 2,
    title: "Why Lucknow is India's Secret Weapon for Competitive Exams",
    excerpt: "An in-depth look at how the academic hubs of Hazratganj and Aliganj are shaping the future of Indian bureaucracy.",
    author: "Admin",
    date: "March 15, 2026",
    category: "Local Authority",
  }
];

export default function UpdatesPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-20 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter uppercase mb-4">Latest <span className="text-emerald-600">Updates</span></h1>
          <p className="text-slate-500 font-bold text-xl">Expert insights from Lucknow's academic heart.</p>
        </div>

        <div className="grid gap-10">
          {POSTS.map(post => (
            <Card key={post.id} className="border-none shadow-xl rounded-[3rem] overflow-hidden group hover:shadow-2xl transition-all duration-500">
               <div className="md:flex">
                 <div className="md:w-1/3 bg-emerald-600 flex items-center justify-center p-12 text-white">
                   <Sparkles size={80} className="opacity-20 group-hover:scale-110 transition-transform" />
                 </div>
                 <div className="md:w-2/3 p-10 md:p-12">
                   <Badge className="bg-emerald-50 text-emerald-600 border-none px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest mb-6">
                     {post.category}
                   </Badge>
                   <h2 className="text-3xl font-black text-slate-800 mb-6 group-hover:text-emerald-600 transition-colors leading-tight">{post.title}</h2>
                   <p className="text-slate-500 text-lg leading-relaxed mb-8">{post.excerpt}</p>

                   <div className="flex items-center justify-between">
                     <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                       <span className="flex items-center gap-1.5"><User size={14} /> {post.author}</span>
                       <span className="flex items-center gap-1.5"><Calendar size={14} /> {post.date}</span>
                     </div>
                     <Button variant="ghost" className="font-black text-emerald-600 uppercase tracking-widest text-xs group-hover:gap-3 transition-all" asChild>
                       <Link href={`/updates/${post.id}`}>Read More <ArrowRight size={14} /></Link>
                     </Button>
                   </div>
                 </div>
               </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
