"use client";

import React from "react";

import { Form, Formik } from "formik";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Yup from "yup";

import Button from "@spt/components/button";
import Input from "@spt/components/input";
import Modal from "@spt/components/modal";
import { useInstitutionLoginMutation } from "@spt/hooks/apiRequests/useInstitutionLoginMutation";
import { useLoginMutation } from "@spt/hooks/apiRequests/useSigninMutation";
import { useLoginModalStore } from "@spt/store/loginModalStore";
import { validations } from "@spt/utils/validation";

const validationSchema = Yup.object().shape({
  email: validations.email,
  password: validations.passwordLogin,
});

const LINK_CLASS =
  "font-medium text-[var(--color-yellow)] hover:underline";

/**
 * Pops up whenever the API answers "Authenticated, please login" (see the
 * response interceptor in apiClient). Logs the user in right where they are —
 * no redirect — and the pages then refresh the data that failed.
 *
 * Mounted once in the root layout; opened and closed through useLoginModalStore.
 */
const LoginModal = () => {
  const pathname = usePathname();

  const isOpen = useLoginModalStore((state) => state.isOpen);
  const sessionExpired = useLoginModalStore((state) => state.sessionExpired);
  const close = useLoginModalStore((state) => state.close);
  const completeLogin = useLoginModalStore((state) => state.completeLogin);

  // The institution portal has its own login rules (institution accounts only),
  // so inside it the modal signs in through that flow instead.
  const isInstitutionRoute = Boolean(pathname?.startsWith("/institution"));

  const learnerLogin = useLoginMutation({
    stayOnPage: true,
    onSuccess: completeLogin,
  });
  const institutionLogin = useInstitutionLoginMutation({
    stayOnPage: true,
    onSuccess: completeLogin,
  });
  const { loginHandler, isLoading } = isInstitutionRoute
    ? institutionLogin
    : learnerLogin;

  // The modal lives above every page, so it has to close itself when the user
  // moves on (Forgot Password, Sign Up, the unverified-email redirect, …).
  React.useEffect(() => {
    close();
  }, [pathname, close]);

  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close]);

  return (
    <Modal
      open={isOpen}
      onClose={close}
      size="sm"
      title={
        sessionExpired ? "Your session has expired" : "Please log in to continue"
      }
      description={
        sessionExpired
          ? "For your security, please log in again to continue where you left off."
          : "You need to be logged in to do that. Log in below to continue where you left off."
      }
    >
      <Formik
        initialValues={{ email: "", password: "" }}
        validationSchema={validationSchema}
        validateOnBlur={true}
        validateOnChange={true}
        onSubmit={(values, { setSubmitting }) =>
          loginHandler(values, { setSubmitting })
        }
      >
        {({ isValid }) => (
          <Form className="space-y-5">
            <Input name="email" type="email" label="Email Address" autoFocus />
            <Input name="password" type="password" label="Password" />

            <div className="flex justify-end">
              <Link
                href={
                  isInstitutionRoute
                    ? "/institution/forgot-password"
                    : "/auth/forgot-password"
                }
                onClick={close}
                className={`${LINK_CLASS} text-sm`}
              >
                Forgot Password?
              </Link>
            </div>

            <Button
              type="submit"
              disabled={!isValid || isLoading}
              className="w-full"
            >
              {isLoading ? "Logging in..." : "Log In"}
            </Button>

            <p className="text-center text-sm text-gray-500">
              Don’t have an account?{" "}
              <Link
                href={isInstitutionRoute ? "/institution/signup" : "/auth/signup"}
                onClick={close}
                className={LINK_CLASS}
              >
                {isInstitutionRoute ? "Apply as an Institution" : "Sign Up"}
              </Link>
            </p>
          </Form>
        )}
      </Formik>
    </Modal>
  );
};

export default LoginModal;
