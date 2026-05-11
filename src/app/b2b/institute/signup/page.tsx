"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Building2,
  Palette,
  Users,
  FileCheck,
  PartyPopper,
  ChevronRight,
  ChevronLeft,
  Loader2,
  CheckCircle2,
  Upload
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";

const steps = [
  { id: "details", title: "Details", icon: Building2 },
  { id: "branding", title: "Branding", icon: Palette },
  { id: "batch", title: "First Batch", icon: Users },
  { id: "students", title: "Import", icon: FileCheck },
  { id: "finish", title: "Launch", icon: PartyPopper }
];

export default function InstituteSignup() {
  const { data: session } = useSession();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    instituteName: "",
    contactEmail: session?.user?.email || "",
    contactPhone: "",
    subdomain: "",
    logoUrl: "",
    primaryColor: "#1a9e6d",
    secondaryColor: "#0d5a47",
    batchName: "",
    examType: "",
    startDate: "",
    endDate: "",
    csvFile: null as File | null
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubdomainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
    setFormData(prev => ({ ...prev, subdomain: value }));
  };

  const handleNext = () => {
    if (currentStep === 0) {
      if (!formData.instituteName || !formData.subdomain || !formData.contactEmail) {
        toast.error("Please fill in all required fields.");
        return;
      }
    }
    setCurrentStep(prev => prev + 1);
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/b2b/institutes/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || "Failed to create institute");
      }

      const data = await res.json();
      toast.success("Institute created successfully!");
      router.push(`/dashboard/institute?id=${data.instituteId}`);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-12">
          <div className="flex items-center justify-between relative">
            {steps.map((step, idx) => (
              <div key={step.id} className="flex flex-col items-center z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  idx <= currentStep ? "bg-emerald-600 text-white shadow-lg" : "bg-white text-slate-400 border-2"
                }`}>
                  {idx < currentStep ? <CheckCircle2 className="h-6 w-6" /> : <step.icon className="h-5 w-5" />}
                </div>
                <span className={`text-[10px] font-black uppercase tracking-widest mt-2 ${
                  idx <= currentStep ? "text-emerald-600" : "text-slate-400"
                }`}>
                  {step.title}
                </span>
              </div>
            ))}
            <div className="absolute top-5 left-0 w-full h-0.5 bg-slate-200 -z-0">
               <div
                 className="h-full bg-emerald-600 transition-all duration-300"
                 style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
               />
            </div>
          </div>
        </div>

        <Card className="border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white">
          <CardHeader className="bg-slate-50 border-b border-slate-100 p-8">
            <CardTitle className="text-2xl font-black uppercase tracking-tight">{steps[currentStep].title}</CardTitle>
            <CardDescription className="font-bold">
               {currentStep === 0 && "Let's start with basic information about your institute."}
               {currentStep === 1 && "Personalize your dashboard with your colors and logo."}
               {currentStep === 2 && "Create your first batch to start tracking students."}
               {currentStep === 3 && "Bulk import your students to get them started."}
               {currentStep === 4 && "Review your details and launch your institute!"}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8">
             {currentStep === 0 && (
               <div className="space-y-6">
                 <div className="space-y-2">
                   <Label htmlFor="instituteName" className="text-xs font-black uppercase tracking-widest text-slate-400">Institute Name</Label>
                   <Input
                     id="instituteName"
                     name="instituteName"
                     placeholder="Lucknow IAS Academy"
                     className="h-12 rounded-2xl border-slate-200 bg-slate-50/50"
                     value={formData.instituteName}
                     onChange={handleInputChange}
                   />
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                     <Label htmlFor="contactEmail" className="text-xs font-black uppercase tracking-widest text-slate-400">Contact Email</Label>
                     <Input
                       id="contactEmail"
                       name="contactEmail"
                       type="email"
                       placeholder="admin@academy.com"
                       className="h-12 rounded-2xl border-slate-200 bg-slate-50/50"
                       value={formData.contactEmail}
                       onChange={handleInputChange}
                     />
                   </div>
                   <div className="space-y-2">
                     <Label htmlFor="contactPhone" className="text-xs font-black uppercase tracking-widest text-slate-400">Contact Phone</Label>
                     <Input
                       id="contactPhone"
                       name="contactPhone"
                       placeholder="+91 98765 43210"
                       className="h-12 rounded-2xl border-slate-200 bg-slate-50/50"
                       value={formData.contactPhone}
                       onChange={handleInputChange}
                     />
                   </div>
                 </div>
                 <div className="space-y-2">
                   <Label htmlFor="subdomain" className="text-xs font-black uppercase tracking-widest text-slate-400">Subdomain</Label>
                   <div className="flex items-center">
                     <Input
                       id="subdomain"
                       placeholder="academy-name"
                       className="h-12 rounded-l-2xl border-slate-200 bg-slate-50/50 border-r-0"
                       value={formData.subdomain}
                       onChange={handleSubdomainChange}
                     />
                     <div className="h-12 px-4 flex items-center bg-slate-100 border-2 border-slate-200 rounded-r-2xl text-slate-400 font-bold text-sm">
                       .scorevault.in
                     </div>
                   </div>
                 </div>
               </div>
             )}

             {currentStep === 1 && (
               <div className="space-y-8">
                 <div className="flex items-center gap-8">
                   <div className="w-32 h-32 rounded-[2rem] bg-slate-100 border-4 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 gap-2 cursor-pointer hover:bg-slate-50 transition-colors">
                     <Upload className="h-6 w-6" />
                     <span className="text-[10px] font-black uppercase">Logo</span>
                   </div>
                   <div className="flex-1 space-y-4">
                     <div className="space-y-2">
                       <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Primary Color</Label>
                       <div className="flex items-center gap-4">
                         <input
                           type="color"
                           name="primaryColor"
                           value={formData.primaryColor}
                           onChange={handleInputChange}
                           className="h-10 w-20 rounded-lg cursor-pointer"
                         />
                         <span className="font-mono text-sm uppercase text-slate-500">{formData.primaryColor}</span>
                       </div>
                     </div>
                     <div className="space-y-2">
                       <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Secondary Color</Label>
                       <div className="flex items-center gap-4">
                         <input
                           type="color"
                           name="secondaryColor"
                           value={formData.secondaryColor}
                           onChange={handleInputChange}
                           className="h-10 w-20 rounded-lg cursor-pointer"
                         />
                         <span className="font-mono text-sm uppercase text-slate-500">{formData.secondaryColor}</span>
                       </div>
                     </div>
                   </div>
                 </div>
               </div>
             )}

             {currentStep === 2 && (
               <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="batchName" className="text-xs font-black uppercase tracking-widest text-slate-400">Batch Name</Label>
                    <Input
                      id="batchName"
                      name="batchName"
                      placeholder="SSC CGL 2026 - Morning Batch"
                      className="h-12 rounded-2xl border-slate-200 bg-slate-50/50"
                      value={formData.batchName}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="examType" className="text-xs font-black uppercase tracking-widest text-slate-400">Exam Type</Label>
                    <select
                      id="examType"
                      name="examType"
                      className="w-full h-12 rounded-2xl border-2 border-slate-200 bg-slate-50/50 px-4 font-bold text-sm outline-none focus:border-emerald-500 transition-colors"
                      value={formData.examType}
                      onChange={handleInputChange}
                    >
                      <option value="">Select Exam Category</option>
                      <option value="ssc_cgl">SSC CGL</option>
                      <option value="upsc_cse">UPSC CSE</option>
                      <option value="jee_main">JEE Main</option>
                      <option value="neet">NEET</option>
                    </select>
                  </div>
               </div>
             )}

             {currentStep === 3 && (
               <div className="py-12 flex flex-col items-center justify-center border-4 border-dashed border-slate-100 rounded-[3rem] bg-slate-50/50 text-center gap-6">
                  <div className="w-16 h-16 bg-white rounded-3xl shadow-xl flex items-center justify-center text-emerald-600">
                    <FileCheck className="h-8 w-8" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">Bulk Import Students</h4>
                    <p className="text-sm text-slate-500 font-medium max-w-xs mx-auto mt-2">
                       Upload a CSV file containing Roll Number, Name, Email, and Phone.
                    </p>
                  </div>
                  <Button variant="outline" className="rounded-2xl border-2 font-bold px-8">
                    Browse CSV File
                  </Button>
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                    You can also add students manually later.
                  </p>
               </div>
             )}

             {currentStep === 4 && (
               <div className="space-y-6">
                  <div className="p-6 bg-emerald-50 rounded-[2rem] border border-emerald-100">
                    <h4 className="text-xs font-black uppercase tracking-[0.3em] text-emerald-600 mb-4">Summary</h4>
                    <div className="grid grid-cols-2 gap-y-4">
                       <div>
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Institute</p>
                         <p className="font-bold text-slate-800">{formData.instituteName}</p>
                       </div>
                       <div>
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Subdomain</p>
                         <p className="font-bold text-emerald-600">{formData.subdomain}.scorevault.in</p>
                       </div>
                       <div>
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">First Batch</p>
                         <p className="font-bold text-slate-800">{formData.batchName || "N/A"}</p>
                       </div>
                    </div>
                  </div>
                  <div className="text-center py-4">
                    <p className="text-sm text-slate-500 font-bold italic leading-relaxed">
                       "Once launched, your institute will be accessible immediately on your custom subdomain. We will also send a welcome kit to your email."
                    </p>
                  </div>
               </div>
             )}
          </CardContent>
          <div className="p-8 pt-0 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setCurrentStep(prev => prev - 1)}
              disabled={currentStep === 0 || isLoading}
              className="rounded-2xl font-black uppercase tracking-widest text-slate-400"
            >
              <ChevronLeft className="h-4 w-4 mr-2" /> Back
            </Button>
            <Button
              onClick={currentStep === steps.length - 1 ? handleSubmit : handleNext}
              disabled={isLoading}
              className="rounded-2xl font-black uppercase tracking-widest px-8 shadow-xl shadow-primary/20"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {currentStep === steps.length - 1 ? "Launch Institute" : "Next Step"}
                  <ChevronRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
