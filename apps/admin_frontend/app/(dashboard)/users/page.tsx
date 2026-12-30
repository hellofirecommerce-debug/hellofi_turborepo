"use client";
import React, { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, Button, ConfirmDialog } from "@repo/ui";
import { ADMIN_MODULES, INVENTORY_PRICE_FLAGS } from "@repo/validations";
import { toast } from "sonner";
import { PageHeader } from "../../../components/ui/PageHeader";
import { Table } from "../../../components/table/Table";
import { TableScroll } from "../../../components/table/TableScroll";
import { TableHeader } from "../../../components/table/TableHeader";
import { TableBody } from "../../../components/table/TableBody";
import { TableRow } from "../../../components/table/TableRow";
import { TableCell } from "../../../components/table/TableCell";
import { GET_STAFF_USERS } from "../../../lib/graphql/queries/staff.queries";
import {
  CREATE_STAFF_USER,
  DELETE_STAFF_USER,
  UPDATE_STAFF_USER,
} from "../../../lib/graphql/mutations/staff.mutations";
import { useCurrentAdmin } from "../../../lib/hooks/useAdminAuth";
import { StaffFormValues, StaffUserModal } from "./StaffUserModal";
import { StaffUser } from "./types";
import { LastUpdatedCell } from "../../../components/ui/LastUpdated";

const moduleName = (key: string) =>
  ADMIN_MODULES.find((m) => m.key === key)?.label.split(" (")[0] ?? key;

const accessSummary = (user: StaffUser) => {
  if (user.userType === "SUPERADMIN") return ["Full access"];
  return user.permissions.map((p) => {
    const flag = INVENTORY_PRICE_FLAGS.find((f) => f.key === p);
    if (flag) return `${flag.label} hidden`;
    const [module, level] = p.split(":");
    return `${moduleName(module ?? "")}${level === "VIEW" ? " (view)" : ""}`;
  });
};

const toInput = (v: StaffFormValues, isEdit: boolean) => ({
  fName: v.fName.trim(),
  lName: v.lName.trim(),
  username: v.username,
  email: v.email.trim() || null,
  userType: v.userType,
  designation: v.designation.trim() || null,
  bio: v.bio.trim() || null,
  permissions: v.userType === "SUPERADMIN" ? [] : v.permissions,
  password: v.password || null,
  ...(isEdit ? { status: v.status } : {}),
});

export default function UsersPage() {
  const me = useCurrentAdmin();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StaffUser | null>(null);
  const [deleting, setDeleting] = useState<StaffUser | null>(null);

  const { data, loading, refetch } = useQuery<{ staffUsers: StaffUser[] }>(
    GET_STAFF_USERS,
    { fetchPolicy: "cache-and-network" },
  );
  const users = data?.staffUsers ?? [];

  const [createUser, { loading: creating }] = useMutation(CREATE_STAFF_USER);
  const [updateUser, { loading: updating }] = useMutation(UPDATE_STAFF_USER);
  const [deleteUser, { loading: removing }] = useMutation(DELETE_STAFF_USER);

  const openModal = (user: StaffUser | null) => {
    setEditing(user);
    setModalOpen(true);
  };

  const handleSubmit = async (values: StaffFormValues) => {
    try {
      if (editing) {
        await updateUser({
          variables: { id: editing.id, input: toInput(values, true) },
        });
        toast.success("User updated successfully");
      } else {
        await createUser({ variables: { input: toInput(values, false) } });
        toast.success("User created successfully");
      }
      setModalOpen(false);
      refetch();
    } catch {
      // shown by the Apollo error link
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteUser({ variables: { id: deleting.id } });
      toast.success("User deleted successfully");
      setDeleting(null);
      refetch();
    } catch {
      // shown by the Apollo error link
    }
  };

  return (
    <div>
      <PageHeader title="Users" breadcrumbs={[{ label: "Users" }]} />

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Admin Panel Users
            </h2>
            <p className="mt-0.5 text-sm text-gray-500">
              Each user has their own login and only sees the sections you allow
            </p>
          </div>
          <Button
            size="md"
            className="w-full gap-2 sm:w-auto"
            onClick={() => openModal(null)}
          >
            <Plus size={15} />
            Add User
          </Button>
        </div>

        <TableScroll>
          <div className="min-w-[1140px]">
            <Table>
              <TableHeader>
                <TableCell isHeader>Name</TableCell>
                <TableCell isHeader>Login</TableCell>
                <TableCell isHeader>Role</TableCell>
                <TableCell isHeader>Access</TableCell>
                <TableCell isHeader>Status</TableCell>
                <TableCell isHeader>Last Updated</TableCell>
                <TableCell isHeader>Action</TableCell>
              </TableHeader>
              <TableBody>
                {loading && !data ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-12 text-center text-gray-400"
                    >
                      Loading users…
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => {
                    const isSelf = user.id === me?.id;
                    return (
                      <TableRow key={user.id}>
                        <TableCell>
                          <p className="font-medium text-gray-800">
                            {user.fName} {user.lName}
                            {isSelf && (
                              <span className="ml-1 text-xs text-gray-400">
                                (you)
                              </span>
                            )}
                          </p>
                          {user.designation && (
                            <p className="text-xs text-gray-500">
                              {user.designation}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="text-gray-600">
                          <p>{user.username ?? "—"}</p>
                          {user.email && (
                            <p className="text-xs text-gray-400">
                              {user.email}
                            </p>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              user.userType === "SUPERADMIN"
                                ? "info"
                                : "default"
                            }
                            size="sm"
                          >
                            {user.userType === "SUPERADMIN"
                              ? "Super Admin"
                              : "Staff"}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-[340px]">
                          <div className="flex flex-wrap gap-1">
                            {accessSummary(user).map((a) => (
                              <span
                                key={a}
                                className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600"
                              >
                                {a}
                              </span>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              user.status === "ACTIVE" ? "active" : "inactive"
                            }
                            size="sm"
                          >
                            {user.status === "ACTIVE" ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <LastUpdatedCell entity="STAFF" id={user.id} />
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Edit ${user.fName}`}
                              onClick={() => openModal(user)}
                              className="h-8 w-8 border border-gray-200 text-gray-500 hover:border-[rgb(33,76,123)] hover:bg-blue-50 hover:text-[rgb(33,76,123)]"
                            >
                              <Pencil size={14} />
                            </Button>
                            {!isSelf && (
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Delete ${user.fName}`}
                                onClick={() => setDeleting(user)}
                                className="h-8 w-8 border border-gray-200 text-gray-500 hover:border-red-300 hover:bg-red-50 hover:text-red-500"
                              >
                                <Trash2 size={14} />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </TableScroll>
      </div>

      <StaffUserModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        isLoading={creating || updating}
        editData={editing}
        isSelf={!!editing && editing.id === me?.id}
      />

      <ConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete User"
        description={`Delete "${deleting?.fName ?? ""} ${deleting?.lName ?? ""}"? They will be logged out and can't log in again. Their blogs stay, without an author. To only block login, edit the user and set Inactive.`}
        confirmLabel="Delete"
        isLoading={removing}
      />
    </div>
  );
}
