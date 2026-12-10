import React from "react";
import { CustomAttributeValue } from "../../api/TermAPI";
import { OutgoingLink } from "../OutgoingLink";
import { rdf, xsd } from "ldkit/namespaces";
import { isLink } from "../../utils/Utils";
import { Chip } from "@mui/material";

export const CustomAttributeValueRenderer: React.FC<{
  value: CustomAttributeValue;
}> = ({ value }) => {
  switch (value.kind) {
    case "iri":
      return <OutgoingLink label={value.value} url={value.value} />;
    case "literal":
      if (
        (value.datatype === xsd.string || value.datatype === xsd.anyURI) &&
        isLink(value.value)
      ) {
        return <OutgoingLink label={value.value} url={value.value} />;
      }
      if (value.datatype === xsd.boolean) {
        const lexical = value.value.trim();
        if (["true", "false", "1", "0"].includes(lexical)) {
          return (
            <Chip
              label={lexical === "true" || lexical === "1" ? "TRUE" : "FALSE"}
            />
          );
        }
      }
      if (value.datatype === rdf.langString && value.language) {
        return <>{`${value.value}@${value.language}`}</>;
      }
      return <>{value.value}</>;
    default:
      return <>{value.value}</>;
  }
};
