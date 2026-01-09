/* eslint-disable jsx-a11y/accessible-emoji */
import React, { useState } from 'react';
import './App.scss';
import cn from 'classnames';

import usersFromServer from './api/users';
import categoriesFromServer from './api/categories';
import productsFromServer from './api/products';

const products = productsFromServer.map(product => {
  const category = categoriesFromServer.find(c => c.id === product.categoryId);
  const user = usersFromServer.find(u => u.id === category.ownerId);

  return {
    ...product,
    category,
    user,
  };
});

export const App = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [sortBy, setSortBy] = useState('');
  const [sortKey, setSortKey] = useState('');

  const visibleProducts = products
    .filter(product => {
      const byPeople = !selectedUser || product.user.id === selectedUser;

      const byQuery = product.name
        .toLowerCase()
        .includes(query.trim().toLowerCase());

      const byCategory =
        !selectedCategory || product.category.id === selectedCategory;

      return byPeople && byQuery && byCategory;
    })
    .sort((a, b) => {
      switch (sortKey) {
        case 'id':
          if (sortBy === 'asc') return a.id - b.id;
          if (sortBy === 'desc') return b.id - a.id;
          break;

        case 'product':
          if (sortBy === 'asc') return a.name.localeCompare(b.name);
          if (sortBy === 'desc') return b.name.localeCompare(a.name);
          break;

        case 'category':
          if (sortBy === 'asc')
            return a.category.title.localeCompare(b.category.title);
          if (sortBy === 'desc')
            return b.category.title.localeCompare(a.category.title);
          break;

        case 'user':
          if (sortBy === 'asc') return a.user.name.localeCompare(b.user.name);
          if (sortBy === 'desc') return b.user.name.localeCompare(a.user.name);
          break;

        default:
          return 0;
      }

      return 0;
    });

  const handleSortClick = key => {
    switch (sortKey === key) {
      case true:
        switch (sortBy) {
          case '':
            setSortBy('asc');
            break;
          case 'asc':
            setSortBy('desc');
            break;
          case 'desc':
            setSortBy('');
            break;
          default:
            setSortBy('');
        }

        break;

      case false:
        setSortKey(key);
        setSortBy('asc');
        break;

      default:
        setSortKey(key);
        setSortBy('asc');
    }
  };

  const resetAll = () => {
    setQuery('');
    setSelectedUser(null);
    setSelectedCategory(null);
    setSortBy('');
  };

  return (
    <div className="section">
      <div className="container">
        <h1 className="title">Product Categories</h1>

        <div className="block">
          <nav className="panel">
            <p className="panel-heading">Filters</p>

            <p className="panel-tabs has-text-weight-bold">
              <a
                data-cy="FilterAllUsers"
                href="#/"
                className={cn({ 'is-active': !selectedUser })}
                onClick={() => setSelectedUser(null)}
              >
                All
              </a>

              {usersFromServer.map(user => (
                <a
                  data-cy="FilterUser"
                  href="#/"
                  key={user.id}
                  className={cn({
                    'is-active': selectedUser === user.id,
                  })}
                  onClick={() => setSelectedUser(user.id)}
                >
                  {user.name}
                </a>
              ))}
            </p>

            <div className="panel-block">
              <p className="control has-icons-left has-icons-right">
                <input
                  data-cy="SearchField"
                  type="text"
                  className="input"
                  placeholder="Search"
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                />

                <span className="icon is-left">
                  <i className="fas fa-search" aria-hidden="true" />
                </span>

                {query && (
                  <span className="icon is-right">
                    {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
                    <button
                      data-cy="ClearButton"
                      type="button"
                      className="delete"
                      onClick={() => setQuery('')}
                    />
                  </span>
                )}
              </p>
            </div>

            <div className="panel-block is-flex-wrap-wrap">
              <a
                href="#/"
                data-cy="AllCategories"
                className={cn('button is-success mr-6', {
                  'is-outlined': selectedCategory !== null,
                })}
                onClick={() => setSelectedCategory(null)}
              >
                All
              </a>

              {categoriesFromServer.map(category => (
                <a
                  key={category.id}
                  data-cy="Category"
                  className={cn('button mr-2 my-1', {
                    'is-info': selectedCategory === category.id,
                  })}
                  href="#/"
                  onClick={() => setSelectedCategory(category.id)}
                >
                  {category.title}
                </a>
              ))}
            </div>

            <div className="panel-block">
              <a
                data-cy="ResetAllButton"
                href="#/"
                className="button is-link is-outlined is-fullwidth"
                onClick={() => resetAll()}
              >
                Reset all filters
              </a>
            </div>
          </nav>
        </div>

        <div className="box table-container">
          {visibleProducts.length === 0 && (
            <p data-cy="NoMatchingMessage">
              No products matching selected criteria
            </p>
          )}

          {visibleProducts.length > 0 && (
            <table
              data-cy="ProductTable"
              className="table is-striped is-narrow is-fullwidth"
            >
              <thead>
                <tr>
                  <th onClick={() => handleSortClick('id')}>
                    <span className="is-flex is-flex-wrap-nowrap">
                      ID
                      <a href="#/">
                        <span className="icon">
                          <i
                            data-cy="SortIcon"
                            className={cn({
                              'fas fa-sort': sortBy === '',
                              'fas fa-sort-up':
                                sortBy === 'asc' && sortKey === 'id',
                              'fas fa-sort-down':
                                sortBy === 'desc' && sortKey === 'id',
                            })}
                          />
                        </span>
                      </a>
                    </span>
                  </th>

                  <th onClick={() => handleSortClick('product')}>
                    <span className="is-flex is-flex-wrap-nowrap">
                      Product
                      <a href="#/">
                        <span className="icon">
                          <i
                            data-cy="SortIcon"
                            className={cn({
                              'fas fa-sort': sortBy === '',
                              'fas fa-sort-up':
                                sortBy === 'asc' && sortKey === 'product',
                              'fas fa-sort-down':
                                sortBy === 'desc' && sortKey === 'product',
                            })}
                          />
                        </span>
                      </a>
                    </span>
                  </th>

                  <th onClick={() => handleSortClick('category')}>
                    <span className="is-flex is-flex-wrap-nowrap">
                      Category
                      <a href="#/">
                        <span className="icon">
                          <i
                            data-cy="SortIcon"
                            className={cn({
                              'fas fa-sort': sortBy === '',
                              'fas fa-sort-up':
                                sortBy === 'asc' && sortKey === 'category',
                              'fas fa-sort-down':
                                sortBy === 'desc' && sortKey === 'category',
                            })}
                          />
                        </span>
                      </a>
                    </span>
                  </th>

                  <th onClick={() => handleSortClick('user')}>
                    <span className="is-flex is-flex-wrap-nowrap">
                      User
                      <a href="#/">
                        <span className="icon">
                          <i
                            data-cy="SortIcon"
                            className={cn({
                              'fas fa-sort': sortBy === '',
                              'fas fa-sort-up':
                                sortBy === 'asc' && sortKey === 'user',
                              'fas fa-sort-down':
                                sortBy === 'desc' && sortKey === 'user',
                            })}
                          />
                        </span>
                      </a>
                    </span>
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleProducts.map(product => (
                  <tr data-cy="Product" key={product.id}>
                    <td className="has-text-weight-bold" data-cy="ProductId">
                      {product.id}
                    </td>

                    <td data-cy="ProductName">{product.name}</td>
                    <td data-cy="ProductCategory">
                      {product.category.icon} - {product.category.title}
                    </td>

                    <td
                      data-cy="ProductUser"
                      className={cn({
                        'has-text-link': product.user.sex === 'm',
                        'has-text-danger': product.user.sex === 'f',
                      })}
                    >
                      {product.user.name}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
