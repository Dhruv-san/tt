import { getCourses } from "@/lib/actions/lms-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Clock, PlayCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function CoursesPage() {
  const courses = await getCourses();

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-20">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-black uppercase tracking-widest mb-4">
              <Sparkles size={12} /> AI-Powered Learning
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter uppercase">
              Course <span className="text-emerald-600">Library</span>
            </h1>
            <p className="text-slate-500 font-medium mt-2">
              Master complex topics with our structured, AI-assisted learning paths.
            </p>
          </div>
        </div>

        {courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course: any) => (
              <Card key={course.id} className="group border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
                <div className="aspect-video bg-slate-100 relative overflow-hidden">
                  {course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <BookOpen size={48} />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <CardHeader className="p-8 pb-4">
                  <Badge className="w-fit mb-4 bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none font-black text-[10px] uppercase tracking-widest px-3">
                    {course._count.modules} Modules
                  </Badge>
                  <CardTitle className="text-2xl font-black text-slate-800 leading-tight uppercase tracking-tight">
                    {course.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-8 pt-0 space-y-6">
                  <p className="text-slate-500 text-sm line-clamp-2 font-medium leading-relaxed">
                    {course.description || "Unlock your potential with this comprehensive course designed for mastery."}
                  </p>
                  <Button asChild className="w-full h-14 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest text-xs shadow-lg shadow-slate-200">
                    <Link href={`/courses/${course.slug}`}>
                      Explore Course <PlayCircle className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center bg-white rounded-[3rem] shadow-xl border border-slate-100">
            <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-300">
              <BookOpen size={40} />
            </div>
            <h3 className="text-2xl font-black text-slate-800 uppercase">Coming Soon</h3>
            <p className="text-slate-400 font-bold text-sm uppercase tracking-widest mt-2">
              Our AI curators are preparing new courses for you.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
