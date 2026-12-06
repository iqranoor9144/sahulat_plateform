import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import AuthShell from "./AuthShell";
import { Field, ErrorNote } from "../../components/common/UI";
import { login, clearError } from "../../redux/slices/authSlice";
import useAuth from "../../hooks/useAuth";
import { homeFor } from "../../utils/format";

const DEMO = [
  ["Customer", "customer@sahulat.pk"],
  ["Provider", "provider@sahulat.pk"],
  ["Admin", "admin@sahulat.pk"],
];

export default function Login() {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthed, role } = useAuth();
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);
  useEffect(() => {
    if (isAuthed) navigate(homeFor(role), { replace: true });
  }, [isAuthed, role, navigate]);

  return (
    <AuthShell
      title="Log in"
      sub="Welcome back. Pick up where your bookings left off."
    >
      <form
        onSubmit={handleSubmit((d) => dispatch(login(d)))}
        className="space-y-4"
        noValidate
      >
        <Field label="Email" error={errors.email?.message}>
          <input
            className="input"
            type="email"
            autoComplete="email"
            {...register("email", { required: "Enter your email" })}
          />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <input
            className="input"
            type="password"
            autoComplete="current-password"
            {...register("password", { required: "Enter your password" })}
          />
        </Field>
        <ErrorNote msg={error} />
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? "Logging in" : "Log in"}
        </button>
      </form>
      <div className="mt-6 rounded-xl border border-dashed border-line p-4">
        <p className="text-sm font-semibold">
          Demo accounts (password: Password123)
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DEMO.map(([l, e]) => (
            <button
              key={e}
              type="button"
              className="btn-ghost !py-1.5"
              onClick={() => {
                setValue("email", e);
                setValue("password", "Password123");
              }}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-6 text-sm text-ink/70">
        New to Sahulat?{" "}
        <Link className="font-semibold text-leaf" to="/register">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
