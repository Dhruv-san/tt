import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, User, Calendar, Rss, Zap } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Exam Prep RSS Feed - SCOREVAULT",
  description: "Real-time updates, mindset shifts, and exam alerts for serious competitive aspirants.",
};

const POSTS = [
  {
    id: 1,
    title: "100 Ways to Millionaire: Integrating Wealth Mindset with Exam Prep",
    excerpt: "Success in exams like UPSC and SSC is 80% mindset. High-performance habits lead to both academic and financial success.",
    author: "Dhruv",
    date: "2026-03-18",
    category: "Mindset",
    type: "CRITICAL"
  },
  {
    id: 2,
    title: "New 2026 SSC CGL Pattern Analysis Released",
    excerpt: "Deep dive into the recent changes in the SSC CGL Tier 2 mathematical abilities section. What you need to know today.",
    author: "Admin",
    date: "2026-03-15",
    category: "Exam Alert",
    type: "UPDATE"
  },
  {
    id: 3,
    title: "UPSC Prelims: Top 5 Current Affairs Topics for June",
    excerpt: "Our intelligence engine has flagged these 5 key topics as high-probability for the upcoming UPSC prelims.",
    author: "Admin",
    date: "2026-03-12",
    category: "Intelligence",
    type: "UPDATE"
  }
];

export default function UpdatesPage() {
  return (
    <div className="min-h-screen bg-[#fafbfc] py-16 px-4">
      <div className="container mx-auto max-w-3xl">
        {/* RSS Feed Header */}
        <div className="flex items-center justify-between mb-12 border-b-4 border-slate-900 pb-6">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase flex items-center gap-3">
              <Rss className="text-orange-500" /> SCOREVAULT <span className="text-emerald-600">FEED</span>
            </h1>
            <p className="text-slate-500 font-bold text-sm uppercase tracking-widest mt-1">Real-time intelligence for aspirants</p>
          </div>
          <div className="hidden sm:block">
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status: Live</p>
              <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Frequency: Hourly</p>
            </div>
          </div>
        </div>

        {/* Feed List */}
        <div className="space-y-0 border-l-2 border-slate-200 ml-4 sm:ml-6">
          {POSTS.map(post => (
            <div key={post.id} className="relative pl-8 pb-12 group">
              {/* Timeline Node */}
              <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-4 border-slate-900 group-hover:border-emerald-500 transition-colors z-10" />

              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group-hover:translate-x-1 duration-300">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-[10px] font-black text-slate-400 font-mono">{post.date}</span>
                  <Badge variant="outline" className={`text-[9px] font-black uppercase tracking-tighter rounded-sm ${
                    post.type === 'CRITICAL' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                  }`}>
                    {post.category}
                  </Badge>
                </div>

                <h2 className="text-xl font-black text-slate-800 mb-3 leading-tight group-hover:text-emerald-600 transition-colors">
                  {post.title}
                </h2>

                <p className="text-slate-500 text-sm font-medium leading-relaxed mb-6">
                  {post.excerpt}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                  <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1"><User size={12} /> {post.author}</span>
                  </div>
                  <Button variant="link" className="p-0 h-auto text-[10px] font-black text-emerald-600 uppercase tracking-widest group-hover:gap-2 transition-all" asChild>
                    <Link href={`/updates/${post.id}`}>View Details <ArrowRight size={12} /></Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Feed Footer */}
        <div className="mt-12 p-8 bg-slate-900 rounded-3xl text-center">
           <Zap className="text-emerald-400 mx-auto mb-4" />
           <h3 className="text-white font-black uppercase tracking-widest text-lg mb-2">Want more updates?</h3>
           <p className="text-slate-400 text-xs font-bold mb-6">Join our dedicated aspirant community for real-time alerts.</p>
           <Button className="bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-xl uppercase tracking-widest text-xs px-8 h-12">
             Join Community
           </Button>
        </div>
      </div>
    </div>
  );
}
