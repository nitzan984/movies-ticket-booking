interface ListProps<T extends { id: string }> {
  title: string;
  items: Array<T>;
  renderItem: (item: T) => React.ReactNode;
  onDeleteItem?: (id: string) => void;
}

const List = <T extends { id: string }>({
  title,
  items,
  renderItem,
  onDeleteItem,
}: ListProps<T>) => {
  const handleDeleteItem = (id: string) => {
    if (onDeleteItem) {
      onDeleteItem(id);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold">{title}</h2>
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.id} className="border p-4 rounded">
            {renderItem(item)}
            {onDeleteItem && (
              <button onClick={() => handleDeleteItem(item.id)}>Delete</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default List;
