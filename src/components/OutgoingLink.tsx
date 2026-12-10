import * as React from "react";
import { OpenInNew } from "@mui/icons-material";

interface OutgoingLinkProps {
  label: string | React.ReactNode;
  url: string;
  className?: string;
  id?: string;
}

export const OutgoingLink: React.FC<OutgoingLinkProps> = ({
  label,
  url,
  className,
  id,
}) => {
  return (
    <span>
      {label}
      <a
        id={id}
        href={url}
        target="_blank"
        style={{ color: "gray" }}
        className={className}
        rel="noopener noreferrer"
      >
        <OpenInNew
          sx={{
            fontSize: "0.9em",
            verticalAlign: "super",
            marginLeft: "0.125rem",
          }}
        />
      </a>
    </span>
  );
};
