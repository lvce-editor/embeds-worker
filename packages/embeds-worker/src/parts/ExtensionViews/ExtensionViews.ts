// Views that were created by extensions, with the connection that owns them.
const owners = new Map<number, string>()

export const add = (id: number, owner: string): void => {
  owners.set(id, owner)
}

export const remove = (id: number): void => {
  owners.delete(id)
}

export const getOwner = (id: unknown): string | undefined => {
  return owners.get(Number(id))
}

export const getIds = (owner: string): readonly number[] => {
  return owners.keys().filter((id) => owners.get(id) === owner).toArray()
}
