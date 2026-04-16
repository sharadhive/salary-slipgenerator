import SalarySlipGenerator from "@/components/SalarySlipGenerator";
import { Calculator, FileSpreadsheet, Users } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="container mx-auto px-4 py-16">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white mb-6 shadow-[var(--shadow-elegant)]">
            <img src="/logo.png" alt="Logo" className="w-12 h-12 object-contain" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            Salary Slip Generator
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Professional salary slip generation with automated calculations, ESIC compliance, and PDF export functionality
          </p>
          <div className="flex justify-center">
            <SalarySlipGenerator />
          </div>
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center p-6 rounded-lg bg-card border shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] transition-all duration-300">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success/10 mb-4">
              <Calculator className="h-6 w-6 text-success" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Automated Calculations</h3>
            <p className="text-muted-foreground text-sm">
              Excel-based formula calculations for Basic, HRA, ESIC, PF, and Professional Tax with proper compliance
            </p>
          </div>

          <div className="text-center p-6 rounded-lg bg-card border shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] transition-all duration-300">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
              <FileSpreadsheet className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Professional Format</h3>
            <p className="text-muted-foreground text-sm">
              Clean, professional salary slip format with company logo support and customizable signature options
            </p>
          </div>

          <div className="text-center p-6 rounded-lg bg-card border shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] transition-all duration-300">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/10 mb-4">
              <Users className="h-6 w-6 text-accent" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Multi-Branch Support</h3>
            <p className="text-muted-foreground text-sm">
              Support for multiple branch addresses with automatic address population and ESIC compliance checks
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
