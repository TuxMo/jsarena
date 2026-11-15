import type { RawNode } from "./raw-value.ts";

export class NodePart {
  static readonly BODY = new NodePart("body");
  static readonly PARAMS = new NodePart("params");
  static readonly ALTERNATE = new NodePart("alternate");
  static readonly DECLARATION = new NodePart("declaration");
  static readonly DECLARATIONS = new NodePart("declarations");
  static readonly INIT = new NodePart("init");
  static readonly LEFT = new NodePart("left");
  static readonly ID = new NodePart("id");
  static readonly KEY = new NodePart("key");
  static readonly PROPERTY = new NodePart("property");
  static readonly PROPERTIES = new NodePart("properties");
  static readonly OBJECT = new NodePart("object");
  static readonly CALLEE = new NodePart("callee");
  static readonly VALUE = new NodePart("value");
  static readonly EXPRESSION = new NodePart("expression");
  static readonly NAME = new NodePart("name");
  static readonly KIND = new NodePart("kind");
  static readonly STATIC = new NodePart("static");
  static readonly COMPUTED = new NodePart("computed");
  static readonly ARGUMENT = new NodePart("argument");
  static readonly ARGUMENTS = new NodePart("arguments");
  static readonly SUPER_CLASS = new NodePart("superClass");
  static readonly ACCESSIBILITY = new NodePart("accessibility");
  static readonly IMPLEMENTS = new NodePart("implements");
  static readonly ABSTRACT = new NodePart("abstract");
  static readonly READONLY = new NodePart("readonly");
  static readonly TYPE_ANNOTATION = new NodePart("typeAnnotation");
  static readonly TYPE_NAME = new NodePart("typeName");
  static readonly PARAMETER = new NodePart("parameter");
  private readonly key: string;
  constructor(key: string) {
    this.key = key;
  }
  of(raw: RawNode): unknown {
    return raw[this.key];
  }
}
