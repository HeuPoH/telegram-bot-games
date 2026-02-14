export interface FactoryItem {
  id: string;
  label: string;
}

export interface IFactory<T extends FactoryItem = FactoryItem> {
  register(id: T['id'], item: T): void;
  getRegistered(id: T['id']): T | undefined;
  getAllRegistered(): T[];
  getFirstRegisteredItem(): T | undefined;
}

export class Factory<
  T extends FactoryItem = FactoryItem,
> implements IFactory<T> {
  private items = new Map<T['id'], T>();

  register(id: T['id'], item: T): void {
    if (this.items.has(id)) {
      throw new Error(`${id} уже зарегистрирован'`);
    }

    this.items.set(id, item);
  }

  getRegistered(id: T['id']): T | undefined {
    const regItem = this.items.get(id);
    if (!regItem) {
      throw new Error(`${id} не зарегистрирован`);
    }

    return regItem;
  }

  getAllRegistered(): T[] {
    return [...this.items.values()];
  }

  getFirstRegisteredItem(): T | undefined {
    return this.items.values().next().value;
  }
}
