"use client";
// "Sell Other Gadgets" form: a device we have no price for → staff send a quote.
// The backend checks the same rules (quoteRequest.schema.ts in packages/validations).

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation } from "@apollo/client/react";
import { CheckCircle2, X } from "lucide-react";
import { CREATE_QUOTE_REQUEST } from "../../lib/graphql/mutations/quoteRequest.mutations";

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  pinCode: "",
  productName: "",
  productType: "",
  brand: "",
  model: "",
  currentMarketValue: "",
  storage: "",
  ram: "",
  age: "",
  physicalCondition: "",
  accessories: "",
  invoiceAvailability: "",
  moreAboutDevice: "",
};
type FormState = typeof EMPTY;
type FieldName = keyof FormState;
type Errors = Partial<Record<FieldName, string>>;

interface FieldConfig {
  name: FieldName;
  label: string;
  placeholder: string;
  hint?: string;
  optional?: boolean;
  type?: "email" | "digits";
  maxLength?: number;
  /** makes it a dropdown */
  options?: [value: string, label: string][];
}

const FIELDS: FieldConfig[] = [
  { name: "name", label: "Name", placeholder: "Enter Your Name", maxLength: 50 },
  {
    name: "email",
    label: "Email",
    placeholder: "Enter Your Email",
    type: "email",
    maxLength: 120,
  },
  {
    name: "phone",
    label: "Phone",
    placeholder: "Enter Your Phone Number",
    type: "digits",
    maxLength: 10,
  },
  {
    name: "pinCode",
    label: "Pin Code",
    placeholder: "Enter Your Current Pin Code",
    type: "digits",
    maxLength: 6,
  },
  {
    name: "productName",
    label: "Product Name",
    placeholder: "Ex: Mac Mini, Canon EOS R5, Mac Studio",
  },
  {
    name: "productType",
    label: "Product Type",
    placeholder: "Ex: Mac Mini, Camera, Drone, PS",
  },
  {
    name: "brand",
    label: "Brand Of Your Product",
    placeholder: "Ex: Apple, Canon, Sony, DJI",
  },
  {
    name: "model",
    label: "Model",
    placeholder: "Paste exact online link of your product",
    hint: "Ex: www.flipkart.com/canon-eos-r50-mirrorless-camera or www.amazon.in/your-product-link",
    maxLength: 500,
  },
  {
    name: "currentMarketValue",
    label: "Current Market Value",
    placeholder: "Select Market Value",
    options: [
      ["less_than_12000", "Less than ₹12,000"],
      ["above_12000", "Above ₹12,000"],
    ],
  },
  {
    name: "storage",
    label: "Storage",
    placeholder: "Ex: 32GB, 64GB, 128GB",
    optional: true,
    maxLength: 50,
  },
  {
    name: "ram",
    label: "RAM",
    placeholder: "Ex: 8GB, 16GB",
    optional: true,
    maxLength: 50,
  },
  {
    name: "age",
    label: "Age Of Your Product",
    placeholder: "Select Age",
    options: [
      ["less_than_3_months", "Less than 3 months"],
      ["3_to_6_months", "3-6 months"],
      ["6_to_12_months", "6-12 months"],
      ["more_than_1_year", "More than 1 year"],
    ],
  },
  {
    name: "physicalCondition",
    label: "Physical Condition",
    placeholder: "Select Condition",
    options: [
      ["excellent", "Excellent"],
      ["good", "Good"],
      ["fair", "Fair"],
      ["poor", "Poor"],
    ],
  },
  {
    name: "accessories",
    label: "Accessories Included",
    placeholder: "Ex: Box, Charger, Cable etc.",
    maxLength: 200,
  },
  {
    name: "invoiceAvailability",
    label: "Original Invoice",
    placeholder: "Select Invoice Availability",
    options: [
      ["available", "Available"],
      ["not_available", "Not Available"],
    ],
  },
];

function checkField(field: FieldConfig, raw: string): string | undefined {
  const value = raw.trim();
  if (!value) {
    if (field.optional) return undefined;
    return field.options
      ? `Please select ${field.label.toLowerCase()}`
      : `${field.label} is required`;
  }
  switch (field.name) {
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
        ? undefined
        : "Please enter a valid email";
    case "phone":
      return /^[6-9]\d{9}$/.test(value)
        ? undefined
        : "Enter a 10-digit number starting with 6, 7, 8 or 9";
    case "pinCode":
      return /^\d{6}$/.test(value)
        ? undefined
        : "Pin code must be exactly 6 digits";
    case "productName":
      return value.length >= 2
        ? undefined
        : "Product name must be at least 2 characters";
    // devices we don't take: told as soon as the option is picked
    case "currentMarketValue":
      return value === "less_than_12000"
        ? "Sorry, we are unable to process devices with a market value below ₹12,000 at this time."
        : undefined;
    case "invoiceAvailability":
      return value === "not_available"
        ? "Sorry, we are currently not accepting devices without the original invoice."
        : undefined;
  }
}

const inputCls = (error?: string) =>
  `w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-primary ${
    error ? "border-red-400" : "border-gray-300"
  }`;

/** the backend's message, or its first field message */
function serverMessage(err: any): string {
  const first = err?.errors?.[0];
  const fieldErrors = first?.extensions?.fieldErrors as
    | Record<string, string[]>
    | undefined;
  return (
    Object.values(fieldErrors ?? {})[0]?.[0] ??
    first?.message ??
    "Something went wrong. Please try again."
  );
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function QuoteRequestModal({ isOpen, onClose }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [reqNo, setReqNo] = useState<string | null>(null);
  const [createQuoteRequest, { loading }] = useMutation<{
    createQuoteRequest: string;
  }>(CREATE_QUOTE_REQUEST);

  // lock scroll + Esc to close
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // typed text stays when the popup is closed by mistake
  const close = () => {
    if (reqNo) setReqNo(null);
    onClose();
  };

  const change = (field: FieldConfig, raw: string) => {
    const value = field.type === "digits" ? raw.replace(/\D/g, "") : raw;
    setForm((p) => ({ ...p, [field.name]: value }));
    setErrors((p) => ({
      ...p,
      [field.name]: field.options ? checkField(field, value) : undefined,
    }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found: Errors = {};
    for (const field of FIELDS) {
      const error = checkField(field, form[field.name]);
      if (error) found[field.name] = error;
    }
    setErrors(found);
    const first = FIELDS.find((f) => found[f.name]);
    if (first) {
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${first.name}"]`)
        ?.focus();
      return;
    }

    setServerError(null);
    try {
      const { data, error } = await createQuoteRequest({
        variables: { input: form },
      });
      if (!data?.createQuoteRequest) throw error;
      setReqNo(data.createQuoteRequest);
      setForm(EMPTY);
    } catch (err) {
      setServerError(serverMessage(err));
    }
  };

  // in <body>: a moving (animated) parent would shift a fixed popup
  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sell other gadgets"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-3xl flex-col rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-gray-900 sm:text-lg">
              Sell Other Gadgets
            </h2>
            {!reqNo && (
              <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
                Fill in the details and get a quote within 24 to 48 hours.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="cursor-pointer rounded-full p-1 text-gray-500 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>

        {reqNo ? (
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CheckCircle2 size={48} className="text-success" />
            <p className="text-lg font-bold text-gray-900">
              Quote request submitted
            </p>
            <p className="text-sm text-gray-600">
              Request No: <span className="font-semibold">{reqNo}</span>
              <br />
              We will reach out to you within 24 to 48 hours.
            </p>
            <button
              type="button"
              onClick={close}
              className="mt-2 cursor-pointer rounded-full bg-primary px-8 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Done
            </button>
          </div>
        ) : (
          <form
            ref={formRef}
            onSubmit={submit}
            noValidate
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {FIELDS.map((field) => {
                  const error = errors[field.name];
                  const common = {
                    name: field.name,
                    value: form[field.name],
                    "aria-invalid": !!error,
                    className: inputCls(error),
                  };
                  return (
                    <label key={field.name} className="block">
                      <span className="mb-1 block text-xs font-semibold text-gray-700">
                        {field.label}{" "}
                        {field.optional ? (
                          <span className="font-normal text-gray-400">
                            (if any)
                          </span>
                        ) : (
                          "*"
                        )}
                      </span>
                      {field.options ? (
                        <select
                          {...common}
                          onChange={(e) => change(field, e.target.value)}
                        >
                          <option value="">{field.placeholder}</option>
                          {field.options.map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          {...common}
                          type={field.type === "email" ? "email" : "text"}
                          inputMode={
                            field.type === "digits" ? "numeric" : undefined
                          }
                          maxLength={field.maxLength ?? 100}
                          placeholder={field.placeholder}
                          onChange={(e) => change(field, e.target.value)}
                        />
                      )}
                      {field.hint && (
                        <span className="mt-1 block break-words text-[11px] text-gray-500">
                          {field.hint}
                        </span>
                      )}
                      {error && (
                        <span className="mt-1 block text-[11px] text-red-500">
                          {error}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>

              <label className="mt-4 block">
                <span className="mb-1 block text-xs font-semibold text-gray-700">
                  Tell us about the device (any defect or problem in it)
                </span>
                <textarea
                  name="moreAboutDevice"
                  rows={3}
                  maxLength={1000}
                  className={inputCls()}
                  value={form.moreAboutDevice}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, moreAboutDevice: e.target.value }))
                  }
                />
              </label>

              {serverError && (
                <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
                  {serverError}
                </p>
              )}
            </div>

            <div className="border-t border-gray-100 px-5 py-4 text-center">
              <button
                type="submit"
                disabled={loading}
                className="w-full cursor-pointer rounded-full bg-primary px-10 py-3 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
              >
                {loading ? "Submitting..." : "Request a Quote"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
