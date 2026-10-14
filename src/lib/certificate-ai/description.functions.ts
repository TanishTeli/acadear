import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { certificateWriterInput } from "./input";

export const generateCertificateDescription = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => certificateWriterInput.parse(input))
  .handler(async ({ data }) => {
    const { writeCertificateDescription } = await import("./description.server");
    return writeCertificateDescription(getRequest(), data);
  });