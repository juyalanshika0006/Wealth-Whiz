export type UserRole = "student" | "working_professional";

export interface SavingGoal {
  id: string;
  name: string;
  amount: number;
  timelineMonths: number;
}

interface BaseProfile {
  fullName: string;
  role: UserRole;
  monthlyBudget: number;
  savingGoals: SavingGoal[];
}

export interface StudentProfile extends BaseProfile {
  role: "student";
  monthlyPocketMoney: number;
}

export interface WorkingProfessionalProfile extends BaseProfile {
  role: "working_professional";
  salaryRange:
    | "₹0 - ₹20k"
    | "₹20k - ₹40k"
    | "₹40k - ₹80k"
    | "₹80k - ₹1.2L"
    | "₹1.2L - ₹1.5L"
    | "₹1.5L+";
}

export type OnboardingProfile = StudentProfile | WorkingProfessionalProfile;

const ONBOARDING_STORAGE_KEY = "wealthwise.onboarding.profile";

export function getOnboardingProfile(): OnboardingProfile | null {
  const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as OnboardingProfile;
  } catch {
    return null;
  }
}

export function saveOnboardingProfile(profile: OnboardingProfile): void {
  localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(profile));
}

export function clearOnboardingProfile(): void {
  localStorage.removeItem(ONBOARDING_STORAGE_KEY);
}
