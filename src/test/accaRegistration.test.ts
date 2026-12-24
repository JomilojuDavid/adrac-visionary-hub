import { describe, expect, it } from "vitest";
import {
  emptyAccaRegistrationForm,
  validateAccaRegistration,
} from "@/lib/accaRegistration";

describe("ACCA registration validation", () => {
  it("accepts a complete valid registration", () => {
    const values = {
      delegateName: "ADEYEMI, Tunde Ola",
      organisationName: "ADRAC",
      officeAddress: "Mowe, Ogun State",
      designation: "Finance Director",
      mobileNumber: "+234 803 548 7820",
      emailAddress: "delegate@example.com",
      professionalQualification: "ACA",
      academicQualification: "BSc Accounting",
      paymentDate: "2027-03-10",
    };

    expect(validateAccaRegistration(values)).toEqual({});
  });

  it("reports every mandatory field", () => {
    expect(Object.keys(validateAccaRegistration(emptyAccaRegistrationForm()))).toHaveLength(9);
  });

  it("rejects invalid email, phone, and date formats", () => {
    const values = {
      delegateName: "ADEYEMI, Tunde Ola",
      organisationName: "ADRAC",
      officeAddress: "Mowe, Ogun State",
      designation: "Finance Director",
      mobileNumber: "phone",
      emailAddress: "invalid",
      professionalQualification: "ACA",
      academicQualification: "BSc Accounting",
      paymentDate: "10/03/2027",
    };

    const errors = validateAccaRegistration(values);
    expect(errors.mobileNumber).toBeTruthy();
    expect(errors.emailAddress).toBeTruthy();
    expect(errors.paymentDate).toBeTruthy();
  });
});
