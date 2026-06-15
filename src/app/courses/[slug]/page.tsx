import { getCourseBySlug } from "@/lib/actions/lms-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  BookOpen,
  ChevronRight,
  Clock,
  Layout,
  Play,
  ShieldCheck,
  Sparkles,
  ArrowLeft
} from "lucide-react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export default async function CourseDetailPage({ params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions);
  const course = await getCourseBySlug(params.slug, session?.user?.id);

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h1 className="text-4xl font-black text-slate-900 uppercase">Course Not Found</h1>
          <Button asChild className="mt-6 rounded-2xl font-black uppercase tracking-widest px-8 h-14">
            <Link href="/courses">Back to Library</Link>
          </Button>
        </div>
      </div>
    );
  }

  const isEnrolled = course.enrollments && course.enrollments.length > 0;
  const firstLesson = course.modules?.[0]?.lessons?.[0];

  return (
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="container mx-auto px-6">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-600 font-black text-xs uppercase tracking-widest mb-8 transition-colors group"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Back to Library
        </Link>

        <div className="flex flex-col lg:flex-row gap-16">
          {/* Left Content */}
          <div className="flex-[1.5] space-y-12">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-[0.2em]">
                <Sparkles size={12} /> Certified Learning Path
              </div>
              <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-[0.9] tracking-tighter uppercase">
                {course.title}
              </h1>
              <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-2xl">
                {course.description || "Master the core concepts and advanced techniques in this comprehensive learning track curated by AI and experts."}
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Level", value: "Advanced", icon: ShieldCheck },
                { label: "Modules", value: course.modules.length, icon: Layout },
                { label: "Duration", value: "12 Hours", icon: Clock },
                { label: "Format", value: "Video + Quiz", icon: Play }
              ].map((stat, i) => (
                <div key={i} className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <stat.icon className="h-5 w-5 text-emerald-600 mb-4" />
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</div>
                  <div className="text-lg font-black text-slate-800">{stat.value}</div>
                </div>
              ))}
            </div>

            <div className="space-y-8">
              <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Curriculum</h2>
              <div className="space-y-4">
                {course.modules.map((module: any, idx: number) => (
                  <Card key={module.id} className="border-none shadow-sm bg-slate-50 rounded-[2rem] overflow-hidden">
                    <CardContent className="p-8">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-emerald-600 font-black shadow-sm">
                            {idx + 1}
                          </div>
                          <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">{module.title}</h3>
                        </div>
                        <Badge className="bg-emerald-100 text-emerald-700 border-none font-black text-[10px] uppercase tracking-widest">
                          {module.lessons.length} Lessons
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        {module.lessons.map((lesson: any) => (
                          <div key={lesson.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 group hover:border-emerald-200 transition-colors">
                            <div className="flex items-center gap-3">
                              <Play size={14} className="text-slate-300 group-hover:text-emerald-500 transition-colors" />
                              <span className="text-sm font-bold text-slate-600">{lesson.title}</span>
                            </div>
                            {isEnrolled && (
                              <Link
                                href={`/courses/${params.slug}/lessons/${lesson.id}`}
                                className="text-emerald-600 text-[10px] font-black uppercase tracking-widest hover:underline"
                              >
                                View
                              </Link>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="flex-1">
            <div className="sticky top-32 space-y-8">
              <Card className="border-none shadow-2xl rounded-[3rem] bg-slate-900 text-white overflow-hidden p-10 text-center">
                <div className="aspect-video bg-emerald-600/20 rounded-3xl mb-8 flex items-center justify-center relative overflow-hidden group">
                  <Play className="h-16 w-16 fill-current text-emerald-400 group-hover:scale-110 transition-transform cursor-pointer z-10" />
                  {course.thumbnail && (
                    <img src={course.thumbnail} className="absolute inset-0 w-full h-full object-cover opacity-40" />
                  )}
                </div>

                {isEnrolled ? (
                  <Button asChild className="w-full h-16 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-emerald-900/20">
                    <Link href={firstLesson ? `/courses/${params.slug}/lessons/${firstLesson.id}` : "#"}>
                      CONTINUE LEARNING
                    </Link>
                  </Button>
                ) : (
                  <Button className="w-full h-16 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-emerald-900/20">
                    ENROLL NOW - FREE
                  </Button>
                )}

                <p className="mt-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Life-time access • 100% Online • AI-Assisted
                </p>
              </Card>

              <Card className="border-none shadow-xl rounded-[3rem] bg-white overflow-hidden p-8 border border-slate-100">
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6">Course Features</h4>
                <div className="space-y-4">
                  {[
                    "AI Personal Tutor",
                    "Downloadable Resources",
                    "Certification of Completion",
                    "Expert-led Discussions"
                  ].map((feature, i) => (
                    <div key={i} className="flex items-center gap-3 text-slate-500">
                      <ShieldCheck className="h-4 w-4 text-emerald-500" />
                      <span className="text-xs font-bold">{feature}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
