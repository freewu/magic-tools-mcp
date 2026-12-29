export type ParamMeta = {
  name: string;
  type: string;
  optional: boolean;
  default?: string;
  rest?: boolean;
};
export type OpMeta = {
  name: string;
  doc: string;
  params: ParamMeta[];
  returns: string;
  async?: boolean;
  singleObjectParam?: boolean;
};
export type AppMeta = {
  key: string;
  name: string;
  type: string;
  icon: string;
  dir: string;
  hasLib: boolean;
  operations: OpMeta[];
  constants: { name: string; type: string }[];
};
