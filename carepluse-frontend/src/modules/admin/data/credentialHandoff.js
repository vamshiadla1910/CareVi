let handoff = null;

export function storeCredentialHandoff(credentials) {
  handoff = credentials;
}

export function consumeCredentialHandoff() {
  const credentials = handoff;
  handoff = null;
  return credentials;
}
