import React from "react";
import { List, ListItem, Typography } from "@mui/material";
import { TermInterface } from "../../api/data/terms";
import { CustomAttributeGroup, useCustomAttributes } from "../../api/TermAPI";
import { useLanguage } from "../../context/LanguageContext";
import { getLocalized } from "../../utils/IntlUtils";
import { getEnv } from "../../utils/Utils";
import CollapsibleDetailItemWrapper from "../detail_common/CollapsibleDetailItemWrapper";
import Loader from "../Loader";
import theme from "../../app/theme";
import { CustomAttributeValueRenderer } from "./CustomAttributeValueRenderer";

const CustomAttributeSection: React.FC<CustomAttributeGroup> = ({
  property,
  label,
  values,
}) => {
  const { language } = useLanguage();

  return (
    <CollapsibleDetailItemWrapper
      title={getLocalized(label, language) || property}
    >
      {values.length === 1 ? (
        <Typography
          key={JSON.stringify(values[0])}
          sx={{ whiteSpace: "pre-wrap" }}
          color={theme.palette.common.black}
        >
          <CustomAttributeValueRenderer value={values[0]} />
        </Typography>
      ) : (
        <List>
          {values.map((value) => (
            <ListItem key={JSON.stringify(value)}>
              <Typography
                sx={{ whiteSpace: "pre-wrap" }}
                color={theme.palette.common.black}
              >
                <CustomAttributeValueRenderer value={value} />
              </Typography>
            </ListItem>
          ))}
        </List>
      )}
    </CollapsibleDetailItemWrapper>
  );
};

export const CustomAttributes: React.FC<{ term: TermInterface }> = ({
  term,
}) => {
  const customAttributes = getEnv("ATTRIBUTES", "").split(",");
  const { data, isLoading, isSuccess } = useCustomAttributes(
    term,
    customAttributes
  );

  if (isLoading) return <Loader />;
  if (!isSuccess) return null;

  return (
    <>
      {data
        ?.filter(({ values }) => values.length > 0)
        .map(({ property, label, values }) => (
          <CustomAttributeSection
            key={property}
            property={property}
            label={label}
            values={values}
          />
        ))}
    </>
  );
};
