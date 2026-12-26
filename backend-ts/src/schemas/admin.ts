import { Static, Type } from "@sinclair/typebox";
import { WorkMetadata } from "./work_metadata";
import { Nullable } from "./common";

export const CompanyDto = Type.Object({
  id: Type.String(),
  name: Type.String(),
  works: Type.Optional(Type.Array(Type.Object({
    id: Type.String(),
    title: Type.String(),
  }))),
  metadata: Type.Any(),
}, { $id: "CompanyDto" });
export type CompanyDto = Static<typeof CompanyDto>;

export const PersonWorkDto = Type.Object({
  workId: Type.String(),
  workTitle: Type.String(),
  roleOrTask: Type.String(),
}, { $id: "PersonWorkDto" });
export type PersonWorkDto = Static<typeof PersonWorkDto>;

export const PersonDto = Type.Object({
  id: Type.String(),
  name: Type.String(),
  metadata: Type.Any(),
  staffs: Type.Optional(Type.Array(PersonWorkDto)),
  casts: Type.Optional(Type.Array(PersonWorkDto)),
}, { $id: "PersonDto" });
export type PersonDto = Static<typeof PersonDto>;

export const TitleMappingDto = Type.Object({
  id: Type.String(),
  title: Type.String(),
  record_count: Type.Number(),
}, { $id: "TitleMappingDto" });
export type TitleMappingDto = Static<typeof TitleMappingDto>;

export const AdminWorkDto = Type.Object({
  id: Type.String(),
  title: Type.String(),
  image_filename: Nullable(Type.String()),
  image_path: Nullable(Type.String()),
  image_center_y: Type.Number(),
  raw_metadata: Type.String(),
  metadata: Nullable(WorkMetadata),
  title_mappings: Type.Array(TitleMappingDto),
  index: Nullable(Type.Object({
    record_count: Type.Number(),
  })),
  staffs: Type.Array(Type.Object({
    task: Type.String(),
    name: Type.String(),
    personId: Type.String(),
    metadata: Type.Any(),
  })),
  casts: Type.Array(Type.Object({
    role: Type.String(),
    name: Type.String(),
    personId: Type.String(),
    metadata: Type.Any(),
  })),
}, { $id: "AdminWorkDto" });
export type AdminWorkDto = Static<typeof AdminWorkDto>;
