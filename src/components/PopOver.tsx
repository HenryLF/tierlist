import { useState, type CSSProperties, type PropsWithChildren } from "react";
import settingsLogo from "../assets/dots.svg";

interface PopOverProps extends PropsWithChildren {
  className?: string;
  logoClassName?: string;
  containerClassName?: string;
  img?: string;
  style?: CSSProperties;
}

export default function PopOver({
  children,
  img = settingsLogo,
  className = "",
  logoClassName = "",
  containerClassName = "",
  style,
}: PopOverProps) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={className}
      style={style}
      onMouseLeave={() => setOpen(false)}
    >
      <div className="size-full relative">
        <img
          src={img}
          className={`cursor-pointer ${logoClassName}`}
          onMouseOver={() => setOpen(true)}
        />
        {open && (
          <div
            className={`${containerClassName} absolute top-full`}
            style={style}
          >
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
