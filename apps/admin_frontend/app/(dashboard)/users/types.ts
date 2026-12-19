export interface StaffUser {
  id: string;
  fName: string;
  lName: string;
  username: string | null;
  email: string | null;
  userType: "ADMIN" | "SUPERADMIN";
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  designation: string | null;
  bio: string | null;
  permissions: string[];
  blogCount: number;
  createdAt: string;
}
