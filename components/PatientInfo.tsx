import { Badge } from "./ui/badge";
import { Card } from "./ui/card";

interface PatientInfoProps {
  userType: 'physician' | 'nurse' | 'family';
}

export function PatientInfo({ userType }: PatientInfoProps) {
  const patientData = {
    name: "John Smith",
    age: 67,
    mrn: "MRN-892047",
    room: "ICU-A12",
    admissionDate: "Sept 3, 2025",
    icuDay: 3,
    postOpDay: 2,
    primaryDiagnosis: "Post-operative cardiac surgery",
    procedures: ["CABG x4", "Mitral valve repair"],
    allergies: ["Penicillin", "Latex"],
    attending: "Dr. Sarah Chen",
    nurse: "Maria Rodriguez, RN",
    lifeSupportStatus: {
      ventilator: true,
      vasopressors: true,
      dialysis: false,
      ecmo: false
    }
  };

  return (
    <Card className="p-4 border-2 border-blue-200">
      {/* Critical Zone - Patient ID and Life Support */}
      <div className="mb-4 pb-4 border-b-2 border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">{patientData.name}</h1>
            <div className="flex items-center gap-4 text-lg">
              <span className="font-medium">Age: {patientData.age}</span>
              <span className="font-medium">{patientData.mrn}</span>
              <span className="font-medium">{patientData.room}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-medium">ICU Day #{patientData.icuDay}</div>
            <div className="text-lg font-medium">Post-Op Day #{patientData.postOpDay}</div>
          </div>
        </div>
        
        {/* Life Support Status */}
        <div className="flex gap-2 mt-3">
          <Badge variant={patientData.lifeSupportStatus.ventilator ? "destructive" : "secondary"}>
            Ventilator: {patientData.lifeSupportStatus.ventilator ? "ON" : "OFF"}
          </Badge>
          <Badge variant={patientData.lifeSupportStatus.vasopressors ? "destructive" : "secondary"}>
            Vasopressors: {patientData.lifeSupportStatus.vasopressors ? "ON" : "OFF"}
          </Badge>
          <Badge variant={patientData.lifeSupportStatus.dialysis ? "destructive" : "secondary"}>
            Dialysis: {patientData.lifeSupportStatus.dialysis ? "ON" : "OFF"}
          </Badge>
          <Badge variant={patientData.lifeSupportStatus.ecmo ? "destructive" : "secondary"}>
            ECMO: {patientData.lifeSupportStatus.ecmo ? "ON" : "OFF"}
          </Badge>
        </div>
      </div>

      {/* Additional Information Based on User Type */}
      {userType === 'physician' && (
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <h3 className="font-medium mb-2">Clinical Details</h3>
            <p><strong>Diagnosis:</strong> {patientData.primaryDiagnosis}</p>
            <p><strong>Procedures:</strong> {patientData.procedures.join(", ")}</p>
            <p><strong>Allergies:</strong> {patientData.allergies.join(", ")}</p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Care Team</h3>
            <p><strong>Attending:</strong> {patientData.attending}</p>
            <p><strong>Nurse:</strong> {patientData.nurse}</p>
            <p><strong>Admitted:</strong> {patientData.admissionDate}</p>
          </div>
        </div>
      )}

      {userType === 'nurse' && (
        <div className="text-sm">
          <p><strong>Primary Nurse:</strong> {patientData.nurse}</p>
          <p><strong>Attending:</strong> {patientData.attending}</p>
          <p><strong>Allergies:</strong> <span className="text-red-600 font-medium">{patientData.allergies.join(", ")}</span></p>
        </div>
      )}

      {userType === 'family' && (
        <div className="text-base">
          <p className="mb-2">Your loved one is receiving care in the ICU following cardiac surgery. The medical team is closely monitoring their recovery.</p>
          <p><strong>Primary Doctor:</strong> {patientData.attending}</p>
          <p><strong>Primary Nurse Today:</strong> {patientData.nurse}</p>
        </div>
      )}
    </Card>
  );
}