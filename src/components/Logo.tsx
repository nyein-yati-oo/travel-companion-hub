import logoImg from "@/assets/logo.png";

interface LogoProps {
  size?: number;
  className?: string;
}

const Logo = ({ size = 48, className = "" }: LogoProps) => {
  return (
    <img
      src={logoImg}
      alt="Tour Agent Logo"
      className={`rounded-full object-cover shadow-md ${className}`}
      style={{ width: size, height: size }}
    />
  );
};

export default Logo;
