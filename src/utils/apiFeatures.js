class APIFeatures {
  constructor(query, qs) { this.query = query; this.qs = qs; this.filter_ = {}; }
  filter(allowed = []) {
    const q = { ...this.qs };
    ["page","limit","sort","fields","search"].forEach(k => delete q[k]);
    const parsed = JSON.parse(JSON.stringify(q).replace(/\b(gte|gt|lte|lt|in)\b/g, m => `$${m}`));
    if (allowed.length) Object.keys(parsed).forEach(k => { if (!allowed.includes(k)) delete parsed[k]; });
    this.filter_ = parsed;
    this.query = this.query.find(parsed);
    return this;
  }
  search(fields = []) {
    if (this.qs.search && fields.length) {
      const rx = new RegExp(this.qs.search, "i");
      const or = fields.map(f => ({ [f]: rx }));
      this.query = this.query.find({ $or: or });
      this.filter_.$or = or;
    }
    return this;
  }
  sort() { this.query = this.query.sort(this.qs.sort ? this.qs.sort.split(",").join(" ") : "-createdAt"); return this; }
  fields() { if (this.qs.fields) this.query = this.query.select(this.qs.fields.split(",").join(" ")); return this; }
  paginate() {
    const page = Math.max(1, parseInt(this.qs.page) || 1);
    const limit = Math.min(100, parseInt(this.qs.limit) || 20);
    this.page = page; this.limit = limit;
    this.query = this.query.skip((page - 1) * limit).limit(limit);
    return this;
  }
}
module.exports = APIFeatures;
