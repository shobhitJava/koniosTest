import React, { useEffect, useState, useCallback } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { FixedSizeList as List } from 'react-window';

const ITEM_HEIGHT = 50; // each row height in px
const PAGE_SIZE = 100;  // fetch chunk size

function Items() {
  const { items, fetchItems, pageInfo, query } = useData();
  const [search, setSearch] = useState(query);
  const [loading, setLoading] = useState(false);

  // Fetch initial data
  useEffect(() => {
    setLoading(true);
    fetchItems(1, PAGE_SIZE, '')
      .finally(() => setLoading(false));
  }, [fetchItems]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    await fetchItems(1, PAGE_SIZE, search);
    setLoading(false);
  };

  const handleNext = async () => {
    if (pageInfo.page < pageInfo.totalPages) {
      setLoading(true);
      await fetchItems(pageInfo.page + 1, PAGE_SIZE, search);
      setLoading(false);
    }
  };

  const Row = useCallback(({ index, style }) => {
    const item = items[index];
    if (!item) return <div style={style}>Loading...</div>;
    return (
      <div style={{ ...style, padding: '0.5rem', borderBottom: '1px solid #eee' }}>
        <Link to={`/items/${item.id}`}>{item.name}</Link>
      </div>
    );
  }, [items]);

  return (
    <div style={{ maxWidth: 600, margin: '0 auto' }}>
      <form onSubmit={handleSearch} style={{ marginBottom: '1rem' }}>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search items..."
          style={{ padding: '0.5rem', width: '70%' }}
        />
        <button type="submit" style={{ marginLeft: '0.5rem' }}>Search</button>
      </form>

      {loading && <p>Loading...</p>}

      <List
        height={500}
        itemCount={items.length}
        itemSize={ITEM_HEIGHT}
        width="100%"
      >
        {Row}
      </List>

      <div style={{ marginTop: '1rem', textAlign: 'center' }}>
        <button onClick={handleNext} disabled={pageInfo.page === pageInfo.totalPages || loading}>
          Load More
        </button>
        <p>
          Page {pageInfo.page} of {pageInfo.totalPages} ({pageInfo.total} items)
        </p>
      </div>
    </div>
  );
}

export default Items;
