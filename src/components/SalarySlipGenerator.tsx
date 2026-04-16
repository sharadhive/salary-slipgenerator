import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator, Download, FileSpreadsheet } from "lucide-react";
import html2pdf from "html2pdf.js";

interface FormData {
  employeeName: string;
  employeeId: string;
  email: string;
  branch: string;
  branchAddress: string;
  monthlySalary: string;
  absentDays: number;
  halfDays: number;
  ot: number;
  incentives: number;
  arrears: number;
  otherEarning: number;
  otherDeduction: number;
  pf: number;
  loan: number;
  professionalTaxPeriod: "regular" | "february";
  designation: string;
  department: string;
  fromDate: string;
  toDate: string;
  esicNo: string;
  gender: string;
}

interface Calculations {
  totalDaysInMonth: number;
  paidDays: number;
  perDaySalary: number;
  basic: number;
  hra: number;
  special: number;
  conveyance: number;
  grossEarnings: number;
  esicWages: number;
  esic: number;
  pf: number;
  pt: number;
  loan: number;
  otherDeduction: number;
  totalDeductions: number;
  netSalary: number;
  netWords: string;
}

const SalarySlipGenerator = () => {
  const [showSignatureLine, setShowSignatureLine] = useState(false);
  const [show, setShow] = useState(false);
  const [deductPF, setDeductPF] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    employeeName: "",
    employeeId: "",
    email: "",
    branch: "",
    branchAddress: "",
    monthlySalary: "",
    absentDays: 0,
    halfDays: 0,
    ot: 0,
    incentives: 0,
    arrears: 0,
    otherEarning: 0,
    otherDeduction: 0,
    pf: 0,
    loan: 0,
    professionalTaxPeriod: "regular",
    designation: "",
    department: "",
    fromDate: "",
    toDate: "",
    esicNo: "",
    gender: "M",
  });
  const [logo, setLogo] = useState<string | null>(null);
  const [calc, setCalc] = useState<Calculations | null>(null);

  const branchAddresses = {
    Mohali: "SCF 62, Third Floor, Phase 7, Sector 61, Mohali, Punjab - 160062",
    Thane: "201, Anant Laxmi Chambers, Dada Patil Marg, Opp. Waman Hari Pethe Jewellers, Thane (W) - 400602",
    Vashi: "F-185(A), Sector 30, Vashi, Navi Mumbai - 400703",
    Borivali: "A/401, Court Chamber, Borivali (W) - 400092",
  };

  const numberToWords = (num: number): string => {
    const a = [
      "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
      "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", 
      "Eighteen", "Nineteen"
    ];
    const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

    const inWords = (num: number): string => {
      const numStr = num.toString();
      if (numStr.length > 9) return "Overflow";
      const n = ("000000000" + numStr).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
      if (!n) return "";
      let str = "";
      str += n[1] != "00" ? (a[Number(n[1])] || b[Number(n[1][0])] + " " + a[Number(n[1][1])]) + " Crore " : "";
      str += n[2] != "00" ? (a[Number(n[2])] || b[Number(n[2][0])] + " " + a[Number(n[2][1])]) + " Lakh " : "";
      str += n[3] != "00" ? (a[Number(n[3])] || b[Number(n[3][0])] + " " + a[Number(n[3][1])]) + " Thousand " : "";
      str += n[4] != "0" ? (a[Number(n[4])] || b[Number(n[4][0])] + " " + a[Number(n[4][1])]) + " Hundred " : "";
      str += n[5] != "00" ? (str != "" ? "and " : "") + (a[Number(n[5])] || b[Number(n[5][0])] + " " + a[Number(n[5][1])]) + " " : "";
      return str.trim() + " Rupees Only/-";
    };

    return num ? inWords(num) : "Zero Rupees Only/-";
  };

  const handleChange = (name: string, value: string | number) => {
    if (name === "branch") {
      setFormData({
        ...formData,
        branch: value as string,
        branchAddress: branchAddresses[value as keyof typeof branchAddresses] || "",
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogo(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleCalculate = () => {
    // Get year & month from "toDate" field
    const toDate = new Date(formData.toDate);
    const year = toDate.getFullYear();
    const month = toDate.getMonth() + 1;
    
    // Total days in that month
    const totalDaysInMonth = new Date(year, month, 0).getDate();
    
    // Monthly salary
    const monthlySalary = parseFloat(formData.monthlySalary) || 0;
    const absentDays = parseFloat(formData.absentDays.toString()) || 0;
    const halfDays = parseFloat(formData.halfDays.toString()) || 0;
    
    // Paid days (adjust absent & half days)
    const paidDays = totalDaysInMonth - absentDays - halfDays / 2;
    
    // Per-day salary
    const perDaySalary = monthlySalary / totalDaysInMonth;
    
    // Based on Excel formulas with proper rounding to avoid 1 rupee differences
    const basicComponent = monthlySalary * 0.5; // 50% is basic
    const basic = paidDays === 0 ? 0 : Math.round((basicComponent / totalDaysInMonth) * paidDays);
    
    const hraComponent = monthlySalary * 0.25; // 25% is HRA  
    const hra = paidDays === 0 ? 0 : Math.round((hraComponent / totalDaysInMonth) * paidDays);
    
    const specialComponent = monthlySalary * 0.2; // 20% is special
    const special = Math.round((specialComponent / totalDaysInMonth) * paidDays);
    
    const conveyanceComponent = monthlySalary * 0.05; // 5% is conveyance
    const conveyance = Math.round((conveyanceComponent / totalDaysInMonth) * paidDays);
    
    // Additional earnings from form
    const ot = parseFloat(formData.ot.toString()) || 0;
    const incentives = parseFloat(formData.incentives.toString()) || 0;
    const arrears = parseFloat(formData.arrears.toString()) || 0;
    const otherEarning = parseFloat(formData.otherEarning.toString()) || 0;
    
    // Calculate individual components first, then sum for gross
    const calculatedEarnings = basic + hra + special + conveyance;
    const additionalEarnings = ot + incentives + arrears + otherEarning;
    
    // If there's a rounding difference, adjust it in the basic component
    const expectedEarnings = Math.round((monthlySalary / totalDaysInMonth) * paidDays);
    const earningsDifference = expectedEarnings - calculatedEarnings;
    const adjustedBasic = basic + earningsDifference;
    
    // Gross earnings
    const grossEarnings = adjustedBasic + hra + special + conveyance + additionalEarnings;
    
    // ESIC wages: Gross - Conveyance
    const esicWages = grossEarnings - conveyance;
    
    // ESIC (0.75%): IF(salary>21000,0,ROUNDUP((esicWages)*0.75/100,0))
    const esic = monthlySalary > 21000 ? 0 : Math.ceil((esicWages * 0.75) / 100);
    
    // Professional Tax calculation
    let pt = 0;
    if (formData.gender === "F" && grossEarnings <= 25000) {
      pt = 0;
    } else if (formData.gender === "M" && grossEarnings <= 7500) {
      pt = 0;
    } else if (grossEarnings <= 10000) {
      pt = 175;
    } else {
      pt = formData.professionalTaxPeriod === "february" ? 300 : 200;
    }
    
    // Other deductions
    const pfDeduction = deductPF ? (parseFloat(formData.pf.toString()) || Math.round(adjustedBasic * 0.12)) : 0;
    const loan = parseFloat(formData.loan.toString()) || 0;
    const otherDeduction = parseFloat(formData.otherDeduction.toString()) || 0;
    
    // Total deductions
    const totalDeductions = esic + pt + pfDeduction + loan + otherDeduction;
    
    // Net payment
    const netSalary = grossEarnings - totalDeductions;

    setCalc({
      totalDaysInMonth,
      paidDays,
      perDaySalary,
      basic: adjustedBasic,
      hra,
      special,
      conveyance,
      grossEarnings,
      esicWages,
      esic,
      pf: pfDeduction,
      pt,
      loan,
      otherDeduction,
      totalDeductions,
      netSalary,
      netWords: numberToWords(Math.round(netSalary)),
    });
  };

  const handleGeneratePdf = () => {
    const element = document.getElementById("pdf-content");
    const options = {
      margin: 10,
      filename: `${formData.employeeName}_SalarySlip.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().from(element).set(options).save();
  };

  return (
    <>
      <Dialog open={show} onOpenChange={setShow}>
        <DialogTrigger asChild>
          <Button className="bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-[var(--shadow-elegant)]">
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Generate Salary Slip
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="sr-only">
            <DialogTitle>Employee Salary Information</DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Employee Information</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="employeeName">Employee Name</Label>
                  <Input
                    id="employeeName"
                    value={formData.employeeName}
                    onChange={(e) => handleChange("employeeName", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="employeeId">Employee ID</Label>
                  <Input
                    id="employeeId"
                    value={formData.employeeId}
                    onChange={(e) => handleChange("employeeId", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="designation">Designation</Label>
                  <Input
                    id="designation"
                    value={formData.designation}
                    onChange={(e) => handleChange("designation", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => handleChange("department", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <Select value={formData.gender} onValueChange={(value) => handleChange("gender", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="M">Male</SelectItem>
                      <SelectItem value="F">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="branch">Branch</Label>
                  <Select value={formData.branch} onValueChange={(value) => handleChange("branch", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.keys(branchAddresses).map((branch) => (
                        <SelectItem key={branch} value={branch}>
                          {branch}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="esicNo">ESIC No</Label>
                  <Input
                    id="esicNo"
                    value={formData.esicNo}
                    onChange={(e) => handleChange("esicNo", e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Salary & Attendance</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="fromDate">From Date</Label>
                  <Input
                    id="fromDate"
                    type="date"
                    value={formData.fromDate}
                    onChange={(e) => handleChange("fromDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="toDate">To Date</Label>
                  <Input
                    id="toDate"
                    type="date"
                    value={formData.toDate}
                    onChange={(e) => handleChange("toDate", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="monthlySalary">Monthly Salary (₹)</Label>
                  <Input
                    id="monthlySalary"
                    type="number"
                    value={formData.monthlySalary}
                    onChange={(e) => handleChange("monthlySalary", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="absentDays">Absent Days</Label>
                  <Input
                    id="absentDays"
                    type="number"
                    value={formData.absentDays}
                    onChange={(e) => handleChange("absentDays", parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label htmlFor="halfDays">Half Days</Label>
                  <Input
                    id="halfDays"
                    type="number"
                    value={formData.halfDays}
                    onChange={(e) => handleChange("halfDays", parseFloat(e.target.value) || 0)}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-success">Additional Earnings</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="ot">OT Amount (₹)</Label>
                    <Input
                      id="ot"
                      type="number"
                      value={formData.ot}
                      onChange={(e) => handleChange("ot", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="incentives">Incentives (₹)</Label>
                    <Input
                      id="incentives"
                      type="number"
                      value={formData.incentives}
                      onChange={(e) => handleChange("incentives", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="arrears">Arrears (₹)</Label>
                    <Input
                      id="arrears"
                      type="number"
                      value={formData.arrears}
                      onChange={(e) => handleChange("arrears", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="otherEarning">Other Earnings (₹)</Label>
                    <Input
                      id="otherEarning"
                      type="number"
                      value={formData.otherEarning}
                      onChange={(e) => handleChange("otherEarning", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-destructive">Deductions</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="pf">PF (₹)</Label>
                    <Input
                      id="pf"
                      type="number"
                      value={formData.pf}
                      onChange={(e) => handleChange("pf", parseFloat(e.target.value) || 0)}
                      placeholder="Auto-calculated"
                      disabled={!deductPF}
                    />
                  </div>
                  <div>
                    <Label htmlFor="loan">Loan/Advance (₹)</Label>
                    <Input
                      id="loan"
                      type="number"
                      value={formData.loan}
                      onChange={(e) => handleChange("loan", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="col-span-2">
                    <Label>Professional Tax Period</Label>
                    <div className="flex gap-4 mt-2">
                      <Button
                        type="button"
                        variant={formData.professionalTaxPeriod === "regular" ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleChange("professionalTaxPeriod", "regular")}
                      >
                        Regular Month ₹200
                      </Button>
                      <Button
                        type="button"
                        variant={formData.professionalTaxPeriod === "february" ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleChange("professionalTaxPeriod", "february")}
                      >
                        February ₹300
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formData.professionalTaxPeriod === "february"
                        ? "February professional tax deduction is ₹300"
                        : "Default professional tax deduction is ₹200"}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <Label>PF Deduction Control</Label>
                    <div className="flex gap-4 mt-2">
                      <Button
                        type="button"
                        variant={deductPF ? "default" : "outline"}
                        size="sm"
                        onClick={() => setDeductPF(true)}
                      >
                        Enable PF
                      </Button>
                      <Button
                        type="button"
                        variant={!deductPF ? "default" : "outline"}
                        size="sm"
                        onClick={() => setDeductPF(false)}
                      >
                        Disable PF
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {deductPF ? "PF deduction is enabled (12% of basic salary)" : "PF deduction is disabled"}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="otherDeduction">Other Deductions (₹)</Label>
                    <Input
                      id="otherDeduction"
                      type="number"
                      value={formData.otherDeduction}
                      onChange={(e) => handleChange("otherDeduction", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="logo">Upload Logo</Label>
                    <Input
                      id="logo"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </div>
                  <div>
                    <Label>Signature Line</Label>
                    <div className="flex gap-4 mt-2">
                      <Button
                        type="button"
                        variant={showSignatureLine ? "default" : "outline"}
                        size="sm"
                        onClick={() => setShowSignatureLine(true)}
                      >
                        Show Signatory
                      </Button>
                      <Button
                        type="button"
                        variant={!showSignatureLine ? "default" : "outline"}
                        size="sm"
                        onClick={() => setShowSignatureLine(false)}
                      >
                        Hide Signatory
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button 
              onClick={handleCalculate}
              className="w-full bg-gradient-to-r from-success to-success/80 hover:opacity-90"
            >
              <Calculator className="mr-2 h-4 w-4" />
              Calculate & Preview Salary Slip
            </Button>

            {calc && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Salary Slip Preview
                    <Button onClick={handleGeneratePdf} size="sm">
                      <Download className="mr-2 h-4 w-4" />
                      Download PDF
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div
                    id="pdf-content"
                    className="p-6 bg-white text-black border rounded-lg"
                    style={{ fontFamily: "Arial, sans-serif", fontSize: "14px" }}
                  >
                    {logo && (
                      <div className="text-center mb-4">
                        <img
                          src={logo}
                          alt="Company Logo"
                          className="mx-auto max-h-20"
                        />
                      </div>
                    )}

                    <div className="text-center font-bold mb-4">
                      <p className="text-sm">{formData.branchAddress}</p>
                      {formData.toDate && (
                        <p className="text-sm font-semibold mt-2">
                          Pay slip  of {new Date(formData.toDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-4 text-sm">
                      <div><strong>Employee Name:</strong> {formData.employeeName}</div>
                      <div><strong>Employee ID:</strong> {formData.employeeId}</div>
                      <div><strong>Email:</strong> {formData.email}</div>
                      <div><strong>ESIC No:</strong> {formData.esicNo}</div>
                      <div><strong>Designation:</strong> {formData.designation}</div>
                      <div><strong>Department:</strong> {formData.department}</div>
                      <div><strong>Branch:</strong> {formData.branch}</div>
                      <div><strong>Paid Days:</strong> {calc.paidDays.toFixed(2)}</div>
                    </div>

                    <table className="w-full border-collapse border border-gray-400 mb-4 text-sm">
                      <thead>
                        <tr className="bg-gray-100">
                          <th colSpan={3} className="border border-gray-400 p-2 text-center">EARNINGS</th>
                          <th colSpan={3} className="border border-gray-400 p-2 text-center">DEDUCTIONS</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-gray-400 p-2">Basic</td>
                          <td className="border border-gray-400 p-2" colSpan={2}>₹{calc.basic.toFixed(2)}</td>
                          <td className="border border-gray-400 p-2">E.S.I.C</td>
                          <td className="border border-gray-400 p-2">0.75%</td>
                          <td className="border border-gray-400 p-2">₹{calc.esic.toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-400 p-2">OT - Amount</td>
                          <td className="border border-gray-400 p-2" colSpan={2}>₹{formData.ot.toFixed(2)}</td>
                          <td className="border border-gray-400 p-2">P. Fund</td>
                          <td className="border border-gray-400 p-2">12.00%</td>
                          <td className="border border-gray-400 p-2">₹{calc.pf.toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-400 p-2">HRA</td>
                          <td className="border border-gray-400 p-2" colSpan={2}>₹{calc.hra.toFixed(2)}</td>
                          <td className="border border-gray-400 p-2">Prof. Tax</td>
                          <td className="border border-gray-400 p-2" colSpan={2}>₹{calc.pt.toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-400 p-2">Special</td>
                          <td className="border border-gray-400 p-2" colSpan={2}>₹{calc.special.toFixed(2)}</td>
                          <td className="border border-gray-400 p-2">Loan (Advance)</td>
                          <td className="border border-gray-400 p-2" colSpan={2}>₹{calc.loan.toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-400 p-2">Conveyance</td>
                          <td className="border border-gray-400 p-2" colSpan={2}>₹{calc.conveyance.toFixed(2)}</td>
                          <td className="border border-gray-400 p-2">Other Deductions</td>
                          <td className="border border-gray-400 p-2" colSpan={2}>₹{calc.otherDeduction.toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-400 p-2">Incentives</td>
                          <td className="border border-gray-400 p-2" colSpan={2}>₹{formData.incentives.toFixed(2)}</td>
                          <td className="border border-gray-400 p-2" colSpan={3}></td>
                        </tr>
                        <tr>
                          <td className="border border-gray-400 p-2">Arrears</td>
                          <td className="border border-gray-400 p-2" colSpan={2}>₹{formData.arrears.toFixed(2)}</td>
                          <td className="border border-gray-400 p-2" colSpan={3}></td>
                        </tr>
                        <tr className="bg-gray-100 font-bold">
                          <td className="border border-gray-400 p-2" colSpan={3}>
                            Gross Earnings: ₹{calc.grossEarnings.toFixed(2)}
                          </td>
                          <td className="border border-gray-400 p-2" colSpan={3}>
                            Total Deductions: ₹{calc.totalDeductions.toFixed(2)}
                          </td>
                        </tr>
                        <tr>
                          <td
                            className="border border-gray-400 p-3 text-right font-bold text-lg"
                            colSpan={6}
                          >
                            Net Salary: ₹{calc.netSalary.toFixed(2)}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <div className="flex items-start gap-2 mb-6">
                      <span className="font-semibold">In words:</span>
                      <span className="font-bold text-sm">({calc.netWords})</span>
                    </div>

                    {showSignatureLine && (
                      <div className="text-right mt-10">
                        <div className="w-48 h-12 ml-auto mb-2"></div>
                        <p className="text-sm">Authorized Signatory</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SalarySlipGenerator;
