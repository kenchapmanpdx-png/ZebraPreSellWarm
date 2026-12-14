import { Link } from 'wouter';
import { useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { ingredients, ingredientList, slugify } from '@/data/ingredients';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';

const rows = ingredientList.map(name => {
  const id = slugify(name);
  const data = ingredients[id];
  const dose = data.atAGlance.dose;
  return { id, name, dose, match: [name, data.name, data.scientificName, dose].join(' ').toLowerCase() };
}).sort((a,b) => a.name.localeCompare(b.name, 'en'));

export default function Ingredients() {
  const [query, setQuery] = useState('');
  const results = rows.filter(row => row.match.includes(query.trim().toLowerCase()));
  return <div className="min-h-screen">
    <Navigation />
    <main id="main-content" className="dose-guide">
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Ingredients' }]} />
      <h1>Ingredients and daily doses</h1>
      <p>Amounts cover the full day, including both scoops of powder. Select an ingredient to see its form, research and safety notes.</p>
      <div className="dose-search">
        <label>
          <Search size={20} aria-hidden="true" />
          <input type="search" aria-label="Search ingredients" placeholder="Search ingredients" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <span role="status">{results.length} of {rows.length} ingredients</span>
      </div>
      <ul>
        {results.map(({id, name, dose}) => <li key={id}>
          <Link href={'/ingredients/' + id}>
            <strong>{name}</strong>
            <span>{dose}</span>
            <ArrowUpRight aria-hidden="true" size={21} />
          </Link>
        </li>)}
      </ul>
      {!results.length && <p>No matching ingredients. <button className="underline" onClick={() => setQuery('')}>Clear search</button></p>}
      <p>Checking the capsule shell or carriers? <Link className="underline" href="/excipients">See confirmed and pending details</Link>.</p>
    </main>
    <Footer />
  </div>;
}
