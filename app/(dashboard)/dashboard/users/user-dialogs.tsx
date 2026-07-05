"use client";

import { useActionState, useState } from "react";
import { Edit3, Plus } from "lucide-react";
import { createUserAction, updateUserAction } from "./actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { UserDTO } from "@/lib/users";
import { getUserDialogOpen } from "@/lib/dialog-state";
import type { UserActionState } from "@/lib/validation/users";

const initialState: UserActionState = {};
const roles = ["ADMIN", "USER"] as const;
const statuses = ["ACTIVE", "PENDING", "INACTIVE", "SUSPENDED"] as const;

export function CreateUserDialog() {
  const [requestedOpen, setRequestedOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  function handleOpenChange(nextOpen: boolean) {
    setRequestedOpen(nextOpen);

    if (nextOpen) {
      setFormKey((key) => key + 1);
    }
  }

  return (
    <CreateUserDialogState
      key={formKey}
      requestedOpen={requestedOpen}
      onOpenChange={handleOpenChange}
    />
  );
}

function CreateUserDialogState({
  requestedOpen,
  onOpenChange,
}: {
  requestedOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [state, action, pending] = useActionState(
    createUserAction,
    initialState,
  );

  return (
    <Dialog
      open={getUserDialogOpen(requestedOpen, state)}
      onOpenChange={onOpenChange}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" />
          Create User
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create user</DialogTitle>
          <DialogDescription>
            Add a user account for this starter application.
          </DialogDescription>
        </DialogHeader>
        <UserForm
          action={action}
          state={state}
          pending={pending}
          submitLabel="Create"
          includePassword
        />
      </DialogContent>
    </Dialog>
  );
}

export function EditUserDialog({ user }: { user: UserDTO }) {
  const [requestedOpen, setRequestedOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  function handleOpenChange(nextOpen: boolean) {
    setRequestedOpen(nextOpen);

    if (nextOpen) {
      setFormKey((key) => key + 1);
    }
  }

  return (
    <EditUserDialogState
      key={formKey}
      requestedOpen={requestedOpen}
      onOpenChange={handleOpenChange}
      user={user}
    />
  );
}

function EditUserDialogState({
  requestedOpen,
  onOpenChange,
  user,
}: {
  requestedOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserDTO;
}) {
  const [state, action, pending] = useActionState(
    updateUserAction,
    initialState,
  );

  return (
    <Dialog
      open={getUserDialogOpen(requestedOpen, state)}
      onOpenChange={onOpenChange}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit3 className="h-4 w-4" />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit user</DialogTitle>
          <DialogDescription>
            Update account access without deleting the user record.
          </DialogDescription>
        </DialogHeader>
        <UserForm
          action={action}
          state={state}
          pending={pending}
          submitLabel="Save"
          user={user}
        />
      </DialogContent>
    </Dialog>
  );
}

function UserForm({
  action,
  state,
  pending,
  submitLabel,
  user,
  includePassword = false,
}: {
  action: (formData: FormData) => void;
  state: UserActionState;
  pending: boolean;
  submitLabel: string;
  user?: UserDTO;
  includePassword?: boolean;
}) {
  return (
    <form action={action} className="space-y-4">
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          {state.message}
        </Alert>
      ) : null}

      <FieldError errors={state.fieldErrors?.name}>
        <Label htmlFor={`${user?.id ?? "new"}-name`}>Name</Label>
        <Input
          id={`${user?.id ?? "new"}-name`}
          name="name"
          defaultValue={user?.name}
          required
        />
      </FieldError>

      <FieldError errors={state.fieldErrors?.email}>
        <Label htmlFor={`${user?.id ?? "new"}-email`}>Email</Label>
        <Input
          id={`${user?.id ?? "new"}-email`}
          name="email"
          type="email"
          defaultValue={user?.email}
          required
        />
      </FieldError>

      <div className="grid gap-4 sm:grid-cols-2">
        <FieldError errors={state.fieldErrors?.role}>
          <Label>Role</Label>
          <Select name="role" defaultValue={user?.role ?? "USER"}>
            <SelectTrigger>
              <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent>
              {roles.map((role) => (
                <SelectItem key={role} value={role}>
                  {role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldError>

        <FieldError errors={state.fieldErrors?.status}>
          <Label>Status</Label>
          <Select name="status" defaultValue={user?.status ?? "PENDING"}>
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              {statuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldError>
      </div>

      <FieldError errors={state.fieldErrors?.password}>
        <Label htmlFor={`${user?.id ?? "new"}-password`}>
          {includePassword ? "Password" : "New password"}
        </Label>
        <Input
          id={`${user?.id ?? "new"}-password`}
          name="password"
          type="password"
          required={includePassword}
          placeholder={includePassword ? "Password" : "Leave blank to keep"}
        />
      </FieldError>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}

function FieldError({
  children,
  errors,
}: {
  children: React.ReactNode;
  errors?: string[];
}) {
  return (
    <div className="space-y-1.5">
      {children}
      {errors?.[0] ? (
        <p className="text-xs text-destructive">{errors[0]}</p>
      ) : null}
    </div>
  );
}
