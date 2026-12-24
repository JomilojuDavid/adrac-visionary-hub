export interface AccaRegistrationFormValues {
  delegateName: string;
  organisationName: string;
  officeAddress: string;
  designation: string;
  mobileNumber: string;
  emailAddress: string;
  professionalQualification: string;
  academicQualification: string;
  paymentDate: string;
}

export type AccaRegistrationField = keyof AccaRegistrationFormValues;

export const ACCA_REGISTRATION_FIELDS: Array<{
  key: AccaRegistrationField;
  label: string;
  placeholder?: string;
  type?: "text" | "tel" | "email" | "date" | "textarea";
}> = [
  { key: "delegateName", label: "Delegate's Name (SURNAME, First Name, Middle Name)", placeholder: "SURNAME, First Name, Middle Name" },
  { key: "organisationName", label: "Organisation Name", placeholder: "Organisation name" },
  { key: "officeAddress", label: "Office Address", placeholder: "Office address", type: "textarea" },
  { key: "designation", label: "Designation", placeholder: "Designation" },
  { key: "mobileNumber", label: "Mobile Number", placeholder: "+234 800 000 0000", type: "tel" },
  { key: "emailAddress", label: "Email Address", placeholder: "name@example.com", type: "email" },
  { key: "professionalQualification", label: "Relevant Professional Qualification", placeholder: "Professional qualifications", type: "textarea" },
  { key: "academicQualification", label: "Relevant Academic Qualification", placeholder: "Academic qualifications", type: "textarea" },
  { key: "paymentDate", label: "Training Fees Payment Date (Day/Month/Year)", type: "date" },
];

export const emptyAccaRegistrationForm = (): AccaRegistrationFormValues => ({
  delegateName: "",
  organisationName: "",
  officeAddress: "",
  designation: "",
  mobileNumber: "",
  emailAddress: "",
  professionalQualification: "",
  academicQualification: "",
  paymentDate: "",
});

export const validateAccaRegistration = (
  values: AccaRegistrationFormValues,
): Partial<Record<AccaRegistrationField, string>> => {
  const errors: Partial<Record<AccaRegistrationField, string>> = {};

  for (const field of ACCA_REGISTRATION_FIELDS) {
    if (!values[field.key]?.trim()) {
      errors[field.key] = "This field is required.";
    }
  }

  if (values.emailAddress && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.emailAddress.trim())) {
    errors.emailAddress = "Enter a valid email address.";
  }

  if (
    values.mobileNumber &&
    !/^\+?[0-9()\s.-]{7,20}$/.test(values.mobileNumber.trim())
  ) {
    errors.mobileNumber = "Enter a valid Nigerian or international phone number.";
  }

  if (values.paymentDate && !/^\d{4}-\d{2}-\d{2}$/.test(values.paymentDate)) {
    errors.paymentDate = "Select a valid payment date.";
  }

  return errors;
};

export const buildContinuationUrl = (token: string): string => {
  const url = new URL("/training/acca-sustainability/continue", window.location.origin);
  url.searchParams.set("token", token);
  return url.toString();
};
