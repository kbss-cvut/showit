import { useQuery } from "react-query";
import { QueryEngine } from "ldkit";
import { rdfs } from "./data/namespaces";
import { MultilingualString } from "../utils/IntlUtils";
import { options } from "./data/context";
import { getTermDeclaredAttributesQuery } from "./data/terms";

import {
  getPropertyRelationsQuery,
  getTermDeclaredRelationsQuery,
  getTermRelationsQuery,
  getTermSkosRelationsQuery,
  TermBaseInterface,
  TermInterface,
  TermRelationsInterface,
  Terms,
  TermSkosRelationsInterface,
  TermsRelationsResource,
  TermsSkosRelationsResource,
} from "./data/terms";
import { HIDDEN_VOCABULARY } from "./data/vocabularies";
import { isProperty } from "../utils/TermUtils";

// This is a supertype of TermBaseInterface containing term id and vocabulary id
export type TermBase = Pick<TermBaseInterface, "$id"> & {
  vocabulary: Pick<TermBaseInterface["vocabulary"], "$id">;
};

export const getTerm = async (term: TermBase) => {
  //If user is trying to fetch term from hidden vocabulary, immediately return null -> no retries from React Query
  if (term.vocabulary.$id === HIDDEN_VOCABULARY) return null;

  const data = await Terms.findByIri(term.$id);
  if (!data) {
    // Term not found
    throw new Error("404 Term not found");
  }
  //Removes all mentions of terms coming from hidden vocabulary
  (data.parentTerms as TermBaseInterface[]) = data.parentTerms.filter(
    (term) => term.vocabulary.$id !== HIDDEN_VOCABULARY
  );
  (data.subTerms as TermBaseInterface[]) = data.subTerms.filter(
    (term) => term.vocabulary.$id !== HIDDEN_VOCABULARY
  );

  return data;
};

export const getRelations = async (
  term: TermInterface | undefined
): Promise<TermRelationsInterface[]> => {
  if (typeof term === "undefined") {
    return Promise.reject("Invalid term");
  }
  if (isProperty(term)) {
    return await TermsRelationsResource.query(
      getPropertyRelationsQuery(term.$id)
    );
  } else {
    return await TermsRelationsResource.query(getTermRelationsQuery(term.$id));
  }
};

export const getSkosRelations = async (
  term: TermInterface | undefined
): Promise<TermSkosRelationsInterface[]> => {
  if (typeof term === "undefined") {
    return Promise.reject("Invalid term");
  }
  return await TermsSkosRelationsResource.query(
    getTermSkosRelationsQuery(term.$id)
  );
};

export interface CustomRelationGroup {
  property: string;
  results: TermSkosRelationsInterface[];
}

export const getDeclaredCustomRelations = async (
  term: TermInterface | undefined,
  customRelations: string[]
): Promise<CustomRelationGroup[]> => {
  if (typeof term === "undefined") {
    return Promise.reject("Invalid term");
  }
  return Promise.all(
    customRelations.map(async (property) => ({
      property,
      results: await TermsSkosRelationsResource.query(
        getTermDeclaredRelationsQuery(term.$id, [property])
      ),
    }))
  );
};

export type CustomAttributeValue =
  | { kind: "literal"; value: string; datatype: string; language: string }
  | { kind: "iri"; value: string }
  | { kind: "blankNode"; value: string };

export interface CustomAttributeGroup {
  property: string;
  label: MultilingualString;
  values: CustomAttributeValue[];
}

const attributeQueryEngine = new QueryEngine();

export const getDeclaredCustomAttributes = async (
  term: TermInterface | undefined,
  customAttributes: string[]
): Promise<CustomAttributeGroup[]> => {
  if (typeof term === "undefined") {
    return Promise.reject("Invalid term");
  }
  const properties = Array.from(
    new Set(customAttributes.map((p) => p.trim()).filter(Boolean))
  );
  if (properties.length === 0) return [];

  const groups = new Map<string, CustomAttributeValue[]>(
    properties.map((p) => [p, []])
  );
  const labels = new Map<string, MultilingualString>(
    properties.map((p) => [p, {}])
  );
  const quads = await attributeQueryEngine.queryQuads(
    getTermDeclaredAttributesQuery(term.$id, properties),
    { sources: options.sources! }
  );
  await new Promise<void>((resolve, reject) => {
    quads.on("error", reject);
    quads.on("end", resolve);
    quads.on("data", (quad) => {
      if (
        quad.predicate.value === rdfs.label &&
        quad.object.termType === "Literal"
      ) {
        const label = labels.get(quad.subject.value);
        if (label) label[quad.object.language] = quad.object.value;
      }
      if (quad.subject.value !== term.$id) return;
      const values = groups.get(quad.predicate.value);
      if (!values) return;
      const value = extractQuadValue(quad.object);
      if (
        value !== undefined &&
        !values.some(
          (existing) => JSON.stringify(existing) === JSON.stringify(value!)
        )
      ) {
        values.push(value!);
      }
    });
  });
  return properties.map((property) => ({
    property,
    label: labels.get(property)!,
    values: groups.get(property)!,
  }));
};

const extractQuadValue = (object: any): CustomAttributeValue | undefined => {
  let value: CustomAttributeValue;
  switch (object.termType) {
    case "Literal":
      value = {
        kind: "literal",
        value: object.value,
        datatype: object.datatype.value,
        language: object.language,
      };
      break;
    case "NamedNode":
      value = { kind: "iri", value: object.value };
      break;
    case "BlankNode":
      value = { kind: "blankNode", value: object.value };
      break;
    default:
      return undefined;
  }
  return value;
};

export const useCustomAttributes = (
  term: TermInterface | undefined,
  customAttributes: string[]
) => {
  return useQuery(
    ["custom-attributes", term?.$id, customAttributes],
    () => getDeclaredCustomAttributes(term, customAttributes),
    {
      enabled: !!term,
      notifyOnChangeProps: ["data", "isError", "isLoading", "isSuccess"],
    }
  );
};

export type RelationResult = ReturnType<typeof getRelations> extends Promise<
  (infer U)[]
>
  ? U
  : never;

export type RelationTermResult = RelationResult["range"] extends (infer U)[]
  ? U
  : never;

export const useTerm = (term: TermBase) => {
  return useQuery(["term", term.$id], () => getTerm(term), {
    enabled: !!term.$id,
    notifyOnChangeProps: ["data", "isError"],
  });
};

export const useRelations = (term: TermInterface | undefined) => {
  return useQuery(["relations", term?.$id], () => getRelations(term), {
    enabled: !!term,
    notifyOnChangeProps: ["data", "isError"],
  });
};

export const useSkosRelations = (term: TermInterface | undefined) => {
  return useQuery(["skos-relations", term?.$id], () => getSkosRelations(term), {
    enabled: !!term,
    notifyOnChangeProps: ["data", "isError"],
  });
};

export const useCustomRelations = (
  term: TermInterface | undefined,
  customRelations: string[]
) => {
  return useQuery(
    ["custom-relations", term?.$id, customRelations],
    () => getDeclaredCustomRelations(term, customRelations),
    {
      enabled: !!term,
      notifyOnChangeProps: ["data", "isError"],
    }
  );
};
