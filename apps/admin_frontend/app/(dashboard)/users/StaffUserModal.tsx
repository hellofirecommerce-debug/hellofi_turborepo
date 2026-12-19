"use client";
import React, { useEffect, useState } from "react";
import { Button, Input, Label, Modal } from "@repo/ui";
import { ADMIN_MODULES, AdminModule } from "@repo/validations";
import { Eye, EyeOff } from "lucide-react";
import { StaffUser } from "./types";

type Access = "NONE" | "VIEW" | "MANAGE";

export interface StaffFormValues {
  fName: string;
  lName: string;
  username: string;
  email: string;
  password: string;
  userType: "ADMIN" | "SUPERADMIN";
  status: "ACTIVE" | "INACTIVE";
  designation: string;
  bio: string;
  permissions: string[];
}

const emptyForm: StaffFormValues = {
  fName: "",
  lName: "",
  username: "",
  email: "",
  password: "",
  userType: "ADMIN",
  status: "ACTIVE",
  designation: "",
  bio: "",
  permissions: [],
};

const PRESETS: { label: string; designation: string; permissions: string[] }[] =
  [
    {
      label: "Blog Writer",
      designation: "Blog Writer",
      permissions: ["BLOGS:MANAGE"],
    },
    {
      label: "Inventory Manager",
      designation: "Inventory Manager",
      permissions: ["INVENTORY:MANAGE"],
    },
    {
      label: "View everything",
      designation: "",
      permissions: ADMIN_MODULES.map((m) => `${m.key}:VIEW`),
    },
  ];

const accessOf = (permissions: string[], module: AdminModule): Access =>
  permissions.includes(`${module}:MANAGE`)
    ? "MANAGE"
    : permissions.includes(`${module}:VIEW`)
      ? "VIEW"
      : "NONE";

const selectBase =
  "h-9 rounded-lg border border-gray-200 bg-white px-2 text-sm outline-none focus:border-gray-400 cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-50";
const selectClass = `${selectBase} w-full`;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: StaffFormValues) => void;
  isLoading: boolean;
  editData: StaffUser | null;
  isSelf: boolean;
}

export const StaffUserModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  editData,
  isSelf,
}) => {
  const [form, setForm] = useState<StaffFormValues>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const isEdit = !!editData;

  useEffect(() => {
    if (!isOpen) return;
    setForm(
      editData
        ? {
            fName: editData.fName,
            lName: editData.lName ?? "",
            username: editData.username ?? "",
            email: editData.email ?? "",
            password: "",
            userType: editData.userType,
            status: editData.status === "ACTIVE" ? "ACTIVE" : "INACTIVE",
            designation: editData.designation ?? "",
            bio: editData.bio ?? "",
            permissions: editData.permissions ?? [],
          }
        : emptyForm,
    );
    setErrors({});
    setShowPassword(false);
  }, [isOpen, editData]);

  const set = <K extends keyof StaffFormValues>(
    key: K,
    value: StaffFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const setAccess = (module: AdminModule, access: Access) => {
    const rest = form.permissions.filter((p) => !p.startsWith(`${module}:`));
    set(
      "permissions",
      access === "NONE" ? rest : [...rest, `${module}:${access}`],
    );
  };

  const isSuper = form.userType === "SUPERADMIN";

  const handleSubmit = () => {
    const next: Record<string, string> = {};
    if (!form.fName.trim()) next.fName = "First name is required";
    if (!/^[a-z0-9._-]{3,30}$/.test(form.username.trim().toLowerCase()))
      next.username =
        "3–30 characters: letters, numbers, dot, dash or underscore";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      next.email = "Invalid email address";
    if (!isEdit && form.password.length < 8)
      next.password = "Password must be at least 8 characters";
    if (isEdit && form.password && form.password.length < 8)
      next.password = "Password must be at least 8 characters";
    if (!isSuper && form.permissions.length === 0)
      next.permissions = "Give access to at least one section";
    setErrors(next);
    if (Object.keys(next).length) return;
    onSubmit({ ...form, username: form.username.trim().toLowerCase() });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit User" : "Add User"}
      description={
        isEdit
          ? "Change details, access or password"
          : "The user logs in with this username (or email) and password"
      }
      size="full"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Saving…" : isEdit ? "Save Changes" : "Create User"}
          </Button>
        </div>
      }
    >
      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-2">
        {/* ── Details ── */}
        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="su-fname">First Name *</Label>
              <Input
                id="su-fname"
                value={form.fName}
                onChange={(e) => set("fName", e.target.value)}
              />
              {errors.fName && (
                <span className="text-xs text-red-500">{errors.fName}</span>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="su-lname">Last Name</Label>
              <Input
                id="su-lname"
                value={form.lName}
                onChange={(e) => set("lName", e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="su-username">Username *</Label>
            <Input
              id="su-username"
              value={form.username}
              autoComplete="off"
              onChange={(e) => set("username", e.target.value.toLowerCase())}
              placeholder="e.g. rahul.blogs"
            />
            {errors.username && (
              <span className="text-xs text-red-500">{errors.username}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="su-email">Email (optional)</Label>
            <Input
              id="su-email"
              type="email"
              value={form.email}
              autoComplete="off"
              onChange={(e) => set("email", e.target.value)}
            />
            {errors.email && (
              <span className="text-xs text-red-500">{errors.email}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="su-password">
              {isEdit ? "New Password" : "Password *"}
            </Label>
            <div className="relative">
              <Input
                id="su-password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                autoComplete="new-password"
                onChange={(e) => set("password", e.target.value)}
                placeholder={
                  isEdit
                    ? "Leave empty to keep the current password"
                    : "At least 8 characters"
                }
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {isEdit && !isSelf && (
              <span className="text-xs text-gray-500">
                Changing the password logs this user out everywhere.
              </span>
            )}
            {errors.password && (
              <span className="text-xs text-red-500">{errors.password}</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="su-role">Role</Label>
              <select
                id="su-role"
                value={form.userType}
                disabled={isSelf}
                onChange={(e) =>
                  set("userType", e.target.value as StaffFormValues["userType"])
                }
                className={selectClass}
              >
                <option value="ADMIN">Staff (chosen access)</option>
                <option value="SUPERADMIN">Super Admin (full access)</option>
              </select>
            </div>
            {isEdit && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="su-status">Status</Label>
                <select
                  id="su-status"
                  value={form.status}
                  disabled={isSelf}
                  onChange={(e) =>
                    set("status", e.target.value as StaffFormValues["status"])
                  }
                  className={selectClass}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive (can&apos;t log in)</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="su-designation">Designation</Label>
            <Input
              id="su-designation"
              value={form.designation}
              onChange={(e) => set("designation", e.target.value)}
              placeholder="e.g. Blog Writer"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="su-bio">About (shown on their blogs)</Label>
            <textarea
              id="su-bio"
              rows={4}
              maxLength={2000}
              value={form.bio}
              onChange={(e) => set("bio", e.target.value)}
              placeholder="A short description about this person"
              className="w-full resize-y rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400"
            />
          </div>
        </div>

        {/* ── Access ── */}
        <div className="flex min-w-0 flex-col gap-3">
          <div>
            <p className="text-sm font-medium text-gray-900">Access</p>
            <p className="text-xs text-gray-500">
              View only = can open and see. Add &amp; edit = can also add, edit
              and delete.
            </p>
          </div>

          {isSuper ? (
            <div className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
              Super admins can see and change everything, including users.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setForm((prev) => ({
                        ...prev,
                        permissions: p.permissions,
                        designation: p.designation || prev.designation,
                      }));
                      setErrors((prev) => ({ ...prev, permissions: "" }));
                    }}
                    className="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-700 hover:border-[rgb(33,76,123)] hover:text-[rgb(33,76,123)]"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                {ADMIN_MODULES.map((m) => (
                  <div
                    key={m.key}
                    className="flex items-center justify-between gap-3 px-3 py-2"
                  >
                    <label
                      htmlFor={`acc-${m.key}`}
                      className="text-sm text-gray-700"
                    >
                      {m.label}
                    </label>
                    <select
                      id={`acc-${m.key}`}
                      value={accessOf(form.permissions, m.key)}
                      onChange={(e) =>
                        setAccess(m.key, e.target.value as Access)
                      }
                      className={`${selectBase} w-36 shrink-0`}
                    >
                      <option value="NONE">No access</option>
                      <option value="VIEW">View only</option>
                      <option value="MANAGE">Add &amp; edit</option>
                    </select>
                  </div>
                ))}
              </div>
              {errors.permissions && (
                <span className="text-xs text-red-500">
                  {errors.permissions}
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};
