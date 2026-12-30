import * as React from "react";
import { NavLink as RouterNavLink } from "react-router-dom";
import SpringLogo from "@/assets/Spring_Framework_Logo_2018.svg";
import Link from "./Link";
import { useAuthToken } from "@/login/AuthTokenProvider";
import { useLogout } from "@/use-logout";
import { useCurrentUser } from "@/use-current-user-fullname";
import clsx from "clsx";
import { useEffect, useState } from "react";

function NavLogo() {
  return (
    <div className="flex items-center">
      <div className="flex-shrink-0">
        <Link to="/">
          <img className="h-12" src={SpringLogo} alt="Spring Framework logo" />
        </Link>
      </div>
    </div>
  );
}

type NavBarProps = {
  nav?: React.ReactElement;
  mobileMenuButton?: React.ReactElement;
  mobileMenu?: React.ReactElement;
};
export function NavBar({ nav, mobileMenuButton, mobileMenu }: NavBarProps) {
  return (
    <nav className="bg-spr-green-light">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <NavLogo />
          {nav}
          {mobileMenuButton}
        </div>
      </div>
      {mobileMenu}
    </nav>
  );
}

type NavLinkProps = {
  to: string;
  children: React.ReactNode;
  exact?: boolean;
};
function NavLink({ children, to, exact }: NavLinkProps) {
  return (
    <RouterNavLink
      to={to}
      end={exact}
      className={({ isActive }) =>
        clsx(
          "h-12 px-4 py-2 text-sm font-bold uppercase text-spr-black hover:border-spr-green hover:bg-spr-white",
          isActive || "border-t-4 border-spr-green-light",
          isActive && "border-t-4 border-spr-green bg-spr-white",
        )
      }
    >
      {children}
    </RouterNavLink>
  );
}

type MobileNavLinkProps = {
  to: string;
  children: React.ReactNode;
  exact?: boolean;
  onClick?: () => void;
};
function MobileNavLink({ children, to, exact, onClick }: MobileNavLinkProps) {
  return (
    <RouterNavLink
      to={to}
      end={exact}
      onClick={onClick}
      className={({ isActive }) =>
        clsx(
          "block border-l-4 px-3 py-2 text-base font-bold uppercase text-spr-black hover:border-spr-green hover:bg-spr-white",
          isActive
            ? "border-spr-green bg-spr-white"
            : "border-transparent bg-transparent",
        )
      }
    >
      {children}
    </RouterNavLink>
  );
}

export function DefaultNavBar() {
  const handleSignOut = useLogout();
  const { username, fullname } = useCurrentUser();
  const [profileMenuOpen, setProfileMenuOpen] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <NavBar
      nav={
        <div className="hidden md:block">
          <div className="ml-10 flex space-x-4">
            <NavLink to="/" exact>
              Home
            </NavLink>
            <NavLink to="/owners">Owners</NavLink>
            <NavLink to="/vets">Veterinarians</NavLink>
            <div className="ml-4 flex items-center md:ml-6">
              {!!username && (
                <div className="relative ml-3 ">
                  <div className="">
                    <button
                      onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                      className="focus:ring-white flex max-w-xs items-center rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-spr-gray-dark"
                      id="user-menu"
                      aria-haspopup="true"
                    >
                      <span className="sr-only">Open user menu</span>
                      <ProfileImage
                        url={`/images/${username}.png`}
                        alt={`Profile image of ${username}`}
                      />
                    </button>
                  </div>

                  {profileMenuOpen && (
                    <div
                      className="bg-white absolute right-0 mt-2 w-48 origin-top-right rounded-md bg-spr-white py-1 shadow-lg ring-1 ring-spr-gray-dark ring-opacity-5"
                      role="menu"
                      aria-orientation="vertical"
                      aria-labelledby="user-menu"
                    >
                      <span className="block cursor-pointer border-b px-4 py-2 text-sm text-spr-black">
                        Signed in as <b>{fullname}</b>
                      </span>

                      <button
                        className="block w-full px-4 py-2 text-left text-sm text-spr-black hover:bg-gray-100"
                        role="menuitem"
                        onClick={handleSignOut}
                      >
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      }
      mobileMenuButton={
        <div className="flex items-center md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex items-center justify-center rounded-md p-2 text-spr-black hover:bg-spr-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-spr-green"
            aria-controls="mobile-menu"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close main menu" : "Open main menu"}
          >
            {mobileMenuOpen ? (
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            )}
          </button>
        </div>
      }
      mobileMenu={
        mobileMenuOpen ? (
          <div
            id="mobile-menu"
            className="border-t border-spr-green/20 bg-spr-green-light md:hidden"
          >
            <div className="space-y-1 px-2 pb-3 pt-2">
              <MobileNavLink to="/" exact onClick={closeMobileMenu}>
                Home
              </MobileNavLink>
              <MobileNavLink to="/owners" onClick={closeMobileMenu}>
                Owners
              </MobileNavLink>
              <MobileNavLink to="/vets" onClick={closeMobileMenu}>
                Veterinarians
              </MobileNavLink>
            </div>
            {!!username && (
              <div className="border-t border-spr-green/20 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <ProfileImage
                      url={`/images/${username}.png`}
                      alt={`Profile image of ${username}`}
                    />
                    <span className="text-sm text-spr-black">
                      Signed in as <b>{fullname}</b>
                    </span>
                  </div>
                  <button
                    type="button"
                    className="rounded-md bg-spr-white px-3 py-1.5 text-sm font-semibold text-spr-black hover:bg-gray-100"
                    onClick={() => {
                      closeMobileMenu();
                      handleSignOut();
                    }}
                  >
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : undefined
      }
    />
  );
}

type ProfileImageProps = {
  url: string;
  alt: string;
};
function ProfileImage({ url, alt }: ProfileImageProps) {
  const [token] = useAuthToken();
  const [imageData, setImageData] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setImageData(null);
      return;
    }
    const reader = new FileReader();

    fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.blob())
      .then(
        (blob) =>
          new Promise((resolve, reject) => {
            reader.onload = resolve;
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          }),
      )
      .then((_) => reader.result)
      .then((imageData) =>
        typeof imageData === "string"
          ? setImageData(imageData)
          : setImageData(null),
      );
  }, [token, url]);

  if (imageData) {
    return <img src={imageData} className="h-8 w-8 rounded-full" alt={alt} />;
  }

  return null;
}
