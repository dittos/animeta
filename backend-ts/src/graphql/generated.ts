import type { NodeId } from 'src/resolvers/id';
import type { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
import type { History as HistoryModel } from 'src/entities/history.entity';
import type { User as UserModel } from 'src/entities/user.entity';
import type { Record as RecordModel } from 'src/entities/record.entity';
import type { Work as WorkModel } from 'src/entities/work.entity';
import type { Episode as EpisodeModel } from 'src/entities/episode.entity';
import type { Category as CategoryModel } from 'src/entities/category.entity';
import type { Period as PeriodModel } from 'src/utils/period';
import type { Credit as CreditModel, WorkCredit as WorkCreditModel } from 'src/services/recommendation';
import type { CuratedListMetadata as CuratedListMetadataModel } from 'src/services/curatedList';
import type { MercuriusContext } from 'mercurius';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type ResolverFn<TResult, TParent, TContext, TArgs> = (parent: TParent, args: TArgs, context: TContext, info: GraphQLResolveInfo) => Promise<import("src/types/deep-partial").DeepPartial<TResult>> | import("src/types/deep-partial").DeepPartial<TResult>
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
type CodegenRecord<K extends keyof any, T> = { [P in K]: T };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: NodeId; output: NodeId; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  GraphQLTimestamp: { input: unknown; output: unknown; }
  _FieldSet: { input: unknown; output: unknown; }
};

export type Category = Node & {
  __typename?: 'Category';
  id: Scalars['ID']['output'];
  databaseId: Scalars['String']['output'];
  user?: Maybe<User>;
  name: Scalars['String']['output'];
};

export type Post = Node & {
  __typename?: 'Post';
  id: Scalars['ID']['output'];
  databaseId: Scalars['String']['output'];
  record?: Maybe<Record>;
  statusType?: Maybe<StatusType>;
  status?: Maybe<Scalars['String']['output']>;
  comment?: Maybe<Scalars['String']['output']>;
  containsSpoiler?: Maybe<Scalars['Boolean']['output']>;
  user?: Maybe<User>;
  updatedAt?: Maybe<Scalars['GraphQLTimestamp']['output']>;
  rating?: Maybe<Scalars['Float']['output']>;
  work?: Maybe<Work>;
  episode?: Maybe<Episode>;
};

export type PostConnection = {
  __typename?: 'PostConnection';
  nodes: Array<Post>;
  hasMore: Scalars['Boolean']['output'];
};

export type Record = Node & {
  __typename?: 'Record';
  id: Scalars['ID']['output'];
  databaseId: Scalars['String']['output'];
  title?: Maybe<Scalars['String']['output']>;
  statusType?: Maybe<StatusType>;
  status?: Maybe<Scalars['String']['output']>;
  user?: Maybe<User>;
  work?: Maybe<Work>;
  category?: Maybe<Category>;
  updatedAt?: Maybe<Scalars['GraphQLTimestamp']['output']>;
  rating?: Maybe<Scalars['Float']['output']>;
  hasNewerEpisode?: Maybe<Scalars['Boolean']['output']>;
  posts: PostConnection;
};


export type RecordpostsArgs = {
  beforeId?: InputMaybe<Scalars['ID']['input']>;
  count?: InputMaybe<Scalars['Int']['input']>;
};

export type RecordConnection = {
  __typename?: 'RecordConnection';
  nodes: Array<Record>;
};

export type User = Node & {
  __typename?: 'User';
  id: Scalars['ID']['output'];
  databaseId: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
  joinedAt?: Maybe<Scalars['GraphQLTimestamp']['output']>;
  isTwitterConnected?: Maybe<Scalars['Boolean']['output']>;
  isCurrentUser: Scalars['Boolean']['output'];
  categories: Array<Category>;
  recordCount?: Maybe<Scalars['Int']['output']>;
  postCount?: Maybe<Scalars['Int']['output']>;
  posts: PostConnection;
  records: RecordConnection;
  recordFilters: RecordFilters;
};


export type UserpostsArgs = {
  beforeId?: InputMaybe<Scalars['ID']['input']>;
  count?: InputMaybe<Scalars['Int']['input']>;
};


export type UserrecordsArgs = {
  statusType?: InputMaybe<StatusType>;
  categoryId?: InputMaybe<Scalars['ID']['input']>;
  orderBy?: InputMaybe<RecordOrder>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type UserrecordFiltersArgs = {
  statusType?: InputMaybe<StatusType>;
  categoryId?: InputMaybe<Scalars['ID']['input']>;
};

export type RecordOrder =
  | 'DATE'
  | 'TITLE'
  | 'RATING';

export type RecordFilters = {
  __typename?: 'RecordFilters';
  totalCount: Scalars['Int']['output'];
  filteredCount: Scalars['Int']['output'];
  statusType: RecordFilter;
  categoryId: RecordFilter;
};

export type RecordFilter = {
  __typename?: 'RecordFilter';
  allCount: Scalars['Int']['output'];
  items: Array<RecordFilterItem>;
};

export type RecordFilterItem = {
  __typename?: 'RecordFilterItem';
  key: Scalars['String']['output'];
  count: Scalars['Int']['output'];
};

export type Work = Node & {
  __typename?: 'Work';
  id: Scalars['ID']['output'];
  databaseId: Scalars['String']['output'];
  title?: Maybe<Scalars['String']['output']>;
  imageUrl?: Maybe<Scalars['String']['output']>;
  record?: Maybe<Record>;
  recordCount?: Maybe<Scalars['Int']['output']>;
  metadata?: Maybe<WorkMetadata>;
  episodes?: Maybe<Array<Episode>>;
  episode?: Maybe<Episode>;
  posts: PostConnection;
};


export type WorkepisodeArgs = {
  episode: Scalars['Int']['input'];
};


export type WorkpostsArgs = {
  beforeId?: InputMaybe<Scalars['ID']['input']>;
  count?: InputMaybe<Scalars['Int']['input']>;
  episode?: InputMaybe<Scalars['Int']['input']>;
};

export type Episode = {
  __typename?: 'Episode';
  number: Scalars['Int']['output'];
  postCount?: Maybe<Scalars['Int']['output']>;
  userCount?: Maybe<Scalars['Int']['output']>;
  suspendedUserCount?: Maybe<Scalars['Int']['output']>;
};

export type WorkMetadata = {
  __typename?: 'WorkMetadata';
  periods?: Maybe<Array<Scalars['String']['output']>>;
  studioNames?: Maybe<Array<Scalars['String']['output']>>;
  source?: Maybe<SourceType>;
  websiteUrl?: Maybe<Scalars['String']['output']>;
  namuwikiUrl?: Maybe<Scalars['String']['output']>;
  translatedJaWikipediaUrl?: Maybe<Scalars['String']['output']>;
  annUrl?: Maybe<Scalars['String']['output']>;
  durationMinutes?: Maybe<Scalars['Int']['output']>;
  schedules?: Maybe<Array<WorkSchedule>>;
};

export type SourceType =
  | 'MANGA'
  | 'ORIGINAL'
  | 'LIGHT_NOVEL'
  | 'GAME'
  | 'FOUR_KOMA'
  | 'VISUAL_NOVEL'
  | 'NOVEL';

export type WorkSchedule = {
  __typename?: 'WorkSchedule';
  country: Scalars['String']['output'];
  date?: Maybe<Scalars['GraphQLTimestamp']['output']>;
  datePrecision?: Maybe<DatePrecision>;
  broadcasts?: Maybe<Array<Scalars['String']['output']>>;
};

export type DatePrecision =
  | 'YEAR_MONTH'
  | 'DATE'
  | 'DATE_TIME';

export type Node = {
  id: Scalars['ID']['output'];
};

export type StatusType =
  | 'FINISHED'
  | 'WATCHING'
  | 'SUSPENDED'
  | 'INTERESTED';

export type Query = {
  __typename?: 'Query';
  currentUser?: Maybe<User>;
  user?: Maybe<User>;
  userByName?: Maybe<User>;
  timeline?: Maybe<Array<Maybe<Post>>>;
  work?: Maybe<Work>;
  workByTitle?: Maybe<Work>;
  post?: Maybe<Post>;
  record?: Maybe<Record>;
  curatedLists: Array<CuratedList>;
  curatedList?: Maybe<CuratedList>;
  searchWorks?: Maybe<SearchWorksResult>;
  tablePeriod?: Maybe<TablePeriod>;
  currentTablePeriod: TablePeriod;
  tablePeriods: Array<TablePeriod>;
  tablePeriodNotice?: Maybe<TablePeriodNotice>;
  weeklyWorksChart: Array<WorksChartItem>;
};


export type QueryuserArgs = {
  id: Scalars['ID']['input'];
};


export type QueryuserByNameArgs = {
  name: Scalars['String']['input'];
};


export type QuerytimelineArgs = {
  beforeId?: InputMaybe<Scalars['ID']['input']>;
  count?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryworkArgs = {
  id: Scalars['ID']['input'];
};


export type QueryworkByTitleArgs = {
  title: Scalars['String']['input'];
};


export type QuerypostArgs = {
  id: Scalars['ID']['input'];
};


export type QueryrecordArgs = {
  id: Scalars['ID']['input'];
};


export type QuerycuratedListArgs = {
  id: Scalars['ID']['input'];
};


export type QuerysearchWorksArgs = {
  query: Scalars['String']['input'];
};


export type QuerytablePeriodArgs = {
  period: Scalars['String']['input'];
};


export type QueryweeklyWorksChartArgs = {
  limit: Scalars['Int']['input'];
};

export type CuratedList = {
  __typename?: 'CuratedList';
  id: Scalars['ID']['output'];
  name?: Maybe<Scalars['String']['output']>;
  works?: Maybe<CuratedListWorkConnection>;
};

export type CuratedListWorkConnection = {
  __typename?: 'CuratedListWorkConnection';
  edges?: Maybe<Array<Maybe<CuratedListWorkEdge>>>;
  totalCount?: Maybe<Scalars['Int']['output']>;
};

export type CuratedListWorkEdge = {
  __typename?: 'CuratedListWorkEdge';
  node?: Maybe<Work>;
};

export type SearchWorksResult = {
  __typename?: 'SearchWorksResult';
  edges: Array<SearchWorksResultEdge>;
};

export type SearchWorksResultEdge = {
  __typename?: 'SearchWorksResultEdge';
  node: Work;
  recordCount?: Maybe<Scalars['Int']['output']>;
};

export type TablePeriod = {
  __typename?: 'TablePeriod';
  period: Scalars['String']['output'];
  year: Scalars['Int']['output'];
  month: Scalars['Int']['output'];
  isCurrent: Scalars['Boolean']['output'];
  isRecommendationEnabled: Scalars['Boolean']['output'];
  items: Array<TablePeriodItem>;
};


export type TablePerioditemsArgs = {
  onlyAdded?: InputMaybe<Scalars['Boolean']['input']>;
  username?: InputMaybe<Scalars['String']['input']>;
  withRecommendations?: InputMaybe<Scalars['Boolean']['input']>;
};

export type TablePeriodItem = {
  __typename?: 'TablePeriodItem';
  title: Scalars['String']['output'];
  work: Work;
  record?: Maybe<Record>;
  recommendations?: Maybe<Array<Recommendation>>;
  recommendationScore?: Maybe<Scalars['Int']['output']>;
};

export type Recommendation = RecommendationByCredit;

export type RecommendationByCredit = {
  __typename?: 'RecommendationByCredit';
  credit?: Maybe<Credit>;
  related?: Maybe<Array<WorkCredit>>;
  score?: Maybe<Scalars['Int']['output']>;
};

export type Credit = {
  __typename?: 'Credit';
  type?: Maybe<CreditType>;
  name?: Maybe<Scalars['String']['output']>;
  personId: Scalars['ID']['output'];
};

export type WorkCredit = {
  __typename?: 'WorkCredit';
  workId: Scalars['ID']['output'];
  workTitle: Scalars['String']['output'];
  type?: Maybe<CreditType>;
};

export type CreditType =
  | 'ORIGINAL_WORK'
  | 'CHIEF_DIRECTOR'
  | 'SERIES_DIRECTOR'
  | 'DIRECTOR'
  | 'SERIES_COMPOSITION'
  | 'CHARACTER_DESIGN'
  | 'MUSIC';

export type TablePeriodNotice = {
  __typename?: 'TablePeriodNotice';
  id: Scalars['String']['output'];
  content: Scalars['String']['output'];
  showUntil?: Maybe<Scalars['GraphQLTimestamp']['output']>;
};

export type WorksChartItem = {
  __typename?: 'WorksChartItem';
  rank: Scalars['Int']['output'];
  work: Work;
  diff?: Maybe<Scalars['Int']['output']>;
  sign?: Maybe<Scalars['Int']['output']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  _empty?: Maybe<Scalars['Boolean']['output']>;
  createCategory: CreateCategoryResult;
  createPost: CreatePostResult;
  createRecord: CreateRecordResult;
  deleteCategory: DeleteCategoryResult;
  deletePost: DeletePostResult;
  deleteRecord: DeleteRecordResult;
  renameCategory: RenameCategoryResult;
  updateCategoryOrder: UpdateCategoryOrderResult;
  updateRecordCategoryId: UpdateRecordCategoryIdResult;
  updateRecordRating: UpdateRecordRatingResult;
  updateRecordTitle: UpdateRecordTitleResult;
};


export type MutationcreateCategoryArgs = {
  input: CreateCategoryInput;
};


export type MutationcreatePostArgs = {
  input: CreatePostInput;
};


export type MutationcreateRecordArgs = {
  input: CreateRecordInput;
};


export type MutationdeleteCategoryArgs = {
  input: DeleteCategoryInput;
};


export type MutationdeletePostArgs = {
  input: DeletePostInput;
};


export type MutationdeleteRecordArgs = {
  input: DeleteRecordInput;
};


export type MutationrenameCategoryArgs = {
  input: RenameCategoryInput;
};


export type MutationupdateCategoryOrderArgs = {
  input: UpdateCategoryOrderInput;
};


export type MutationupdateRecordCategoryIdArgs = {
  input: UpdateRecordCategoryIdInput;
};


export type MutationupdateRecordRatingArgs = {
  input: UpdateRecordRatingInput;
};


export type MutationupdateRecordTitleArgs = {
  input: UpdateRecordTitleInput;
};

export type CreateCategoryInput = {
  name: Scalars['String']['input'];
};

export type CreateCategoryResult = {
  __typename?: 'CreateCategoryResult';
  category: Category;
};

export type CreatePostInput = {
  recordId: Scalars['ID']['input'];
  status: Scalars['String']['input'];
  statusType: StatusType;
  comment: Scalars['String']['input'];
  containsSpoiler?: InputMaybe<Scalars['Boolean']['input']>;
  publishTwitter?: InputMaybe<Scalars['Boolean']['input']>;
  rating?: InputMaybe<Scalars['Float']['input']>;
};

export type CreatePostResult = {
  __typename?: 'CreatePostResult';
  post: Post;
};

export type CreateRecordInput = {
  title: Scalars['String']['input'];
  categoryId?: InputMaybe<Scalars['ID']['input']>;
  status: Scalars['String']['input'];
  statusType: StatusType;
  comment: Scalars['String']['input'];
  publishTwitter?: InputMaybe<Scalars['Boolean']['input']>;
  rating?: InputMaybe<Scalars['Float']['input']>;
};

export type CreateRecordResult = {
  __typename?: 'CreateRecordResult';
  record: Record;
  post?: Maybe<Post>;
};

export type DeleteCategoryInput = {
  categoryId: Scalars['ID']['input'];
};

export type DeleteCategoryResult = {
  __typename?: 'DeleteCategoryResult';
  deleted: Scalars['Boolean']['output'];
  user?: Maybe<User>;
};

export type DeletePostInput = {
  postId: Scalars['ID']['input'];
};

export type DeletePostResult = {
  __typename?: 'DeletePostResult';
  deleted: Scalars['Boolean']['output'];
  record?: Maybe<Record>;
};

export type DeleteRecordInput = {
  recordId: Scalars['ID']['input'];
};

export type DeleteRecordResult = {
  __typename?: 'DeleteRecordResult';
  deleted: Scalars['Boolean']['output'];
  user?: Maybe<User>;
};

export type RenameCategoryInput = {
  categoryId: Scalars['ID']['input'];
  name: Scalars['String']['input'];
};

export type RenameCategoryResult = {
  __typename?: 'RenameCategoryResult';
  category: Category;
};

export type UpdateCategoryOrderInput = {
  categoryIds: Array<Scalars['ID']['input']>;
};

export type UpdateCategoryOrderResult = {
  __typename?: 'UpdateCategoryOrderResult';
  categories: Array<Category>;
};

export type UpdateRecordCategoryIdInput = {
  recordId: Scalars['ID']['input'];
  categoryId?: InputMaybe<Scalars['ID']['input']>;
};

export type UpdateRecordCategoryIdResult = {
  __typename?: 'UpdateRecordCategoryIdResult';
  record: Record;
};

export type UpdateRecordRatingInput = {
  recordId: Scalars['ID']['input'];
  rating?: InputMaybe<Scalars['Float']['input']>;
};

export type UpdateRecordRatingResult = {
  __typename?: 'UpdateRecordRatingResult';
  record: Record;
};

export type UpdateRecordTitleInput = {
  recordId: Scalars['ID']['input'];
  title: Scalars['String']['input'];
};

export type UpdateRecordTitleResult = {
  __typename?: 'UpdateRecordTitleResult';
  record: Record;
};



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = CodegenRecord<PropertyKey, never>, TContext = CodegenRecord<PropertyKey, never>, TArgs = CodegenRecord<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = CodegenRecord<PropertyKey, never>, TContext = CodegenRecord<PropertyKey, never>, TArgs = CodegenRecord<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = CodegenRecord<PropertyKey, never>, TContext = CodegenRecord<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = CodegenRecord<PropertyKey, never>, TContext = CodegenRecord<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = CodegenRecord<PropertyKey, never>, TParent = CodegenRecord<PropertyKey, never>, TContext = CodegenRecord<PropertyKey, never>, TArgs = CodegenRecord<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;



/** Mapping of union types */
export type ResolversUnionTypes<_RefType extends CodegenRecord<string, unknown>> = {
  Recommendation: ( Omit<RecommendationByCredit, 'credit' | 'related'> & { credit?: Maybe<_RefType['Credit']>, related?: Maybe<Array<_RefType['WorkCredit']>> } );
};

/** Mapping of interface types */
export type ResolversInterfaceTypes<_RefType extends CodegenRecord<string, unknown>> = {
  Node:
    | ( CategoryModel )
    | ( HistoryModel )
    | ( RecordModel )
    | ( UserModel )
    | ( WorkModel )
  ;
};

/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  Category: ResolverTypeWrapper<CategoryModel>;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  Post: ResolverTypeWrapper<HistoryModel>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  PostConnection: ResolverTypeWrapper<Omit<PostConnection, 'nodes'> & { nodes: Array<ResolversTypes['Post']> }>;
  Record: ResolverTypeWrapper<RecordModel>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  RecordConnection: ResolverTypeWrapper<Omit<RecordConnection, 'nodes'> & { nodes: Array<ResolversTypes['Record']> }>;
  User: ResolverTypeWrapper<UserModel>;
  RecordOrder: RecordOrder;
  RecordFilters: ResolverTypeWrapper<RecordFilters>;
  RecordFilter: ResolverTypeWrapper<RecordFilter>;
  RecordFilterItem: ResolverTypeWrapper<RecordFilterItem>;
  Work: ResolverTypeWrapper<WorkModel>;
  Episode: ResolverTypeWrapper<EpisodeModel>;
  WorkMetadata: ResolverTypeWrapper<WorkMetadata>;
  SourceType: SourceType;
  WorkSchedule: ResolverTypeWrapper<WorkSchedule>;
  DatePrecision: DatePrecision;
  GraphQLTimestamp: ResolverTypeWrapper<Scalars['GraphQLTimestamp']['output']>;
  Node: ResolverTypeWrapper<ResolversInterfaceTypes<ResolversTypes>['Node']>;
  StatusType: StatusType;
  Query: ResolverTypeWrapper<CodegenRecord<PropertyKey, never>>;
  CuratedList: ResolverTypeWrapper<CuratedListMetadataModel>;
  CuratedListWorkConnection: ResolverTypeWrapper<Omit<CuratedListWorkConnection, 'edges'> & { edges?: Maybe<Array<Maybe<ResolversTypes['CuratedListWorkEdge']>>> }>;
  CuratedListWorkEdge: ResolverTypeWrapper<Omit<CuratedListWorkEdge, 'node'> & { node?: Maybe<ResolversTypes['Work']> }>;
  SearchWorksResult: ResolverTypeWrapper<Omit<SearchWorksResult, 'edges'> & { edges: Array<ResolversTypes['SearchWorksResultEdge']> }>;
  SearchWorksResultEdge: ResolverTypeWrapper<Omit<SearchWorksResultEdge, 'node'> & { node: ResolversTypes['Work'] }>;
  TablePeriod: ResolverTypeWrapper<PeriodModel>;
  TablePeriodItem: ResolverTypeWrapper<Omit<TablePeriodItem, 'work' | 'record' | 'recommendations'> & { work: ResolversTypes['Work'], record?: Maybe<ResolversTypes['Record']>, recommendations?: Maybe<Array<ResolversTypes['Recommendation']>> }>;
  Recommendation: ResolverTypeWrapper<ResolversUnionTypes<ResolversTypes>['Recommendation']>;
  RecommendationByCredit: ResolverTypeWrapper<Omit<RecommendationByCredit, 'credit' | 'related'> & { credit?: Maybe<ResolversTypes['Credit']>, related?: Maybe<Array<ResolversTypes['WorkCredit']>> }>;
  Credit: ResolverTypeWrapper<CreditModel>;
  WorkCredit: ResolverTypeWrapper<WorkCreditModel>;
  CreditType: CreditType;
  TablePeriodNotice: ResolverTypeWrapper<TablePeriodNotice>;
  WorksChartItem: ResolverTypeWrapper<Omit<WorksChartItem, 'work'> & { work: ResolversTypes['Work'] }>;
  Mutation: ResolverTypeWrapper<CodegenRecord<PropertyKey, never>>;
  CreateCategoryInput: CreateCategoryInput;
  CreateCategoryResult: ResolverTypeWrapper<Omit<CreateCategoryResult, 'category'> & { category: ResolversTypes['Category'] }>;
  CreatePostInput: CreatePostInput;
  CreatePostResult: ResolverTypeWrapper<Omit<CreatePostResult, 'post'> & { post: ResolversTypes['Post'] }>;
  CreateRecordInput: CreateRecordInput;
  CreateRecordResult: ResolverTypeWrapper<Omit<CreateRecordResult, 'record' | 'post'> & { record: ResolversTypes['Record'], post?: Maybe<ResolversTypes['Post']> }>;
  DeleteCategoryInput: DeleteCategoryInput;
  DeleteCategoryResult: ResolverTypeWrapper<Omit<DeleteCategoryResult, 'user'> & { user?: Maybe<ResolversTypes['User']> }>;
  DeletePostInput: DeletePostInput;
  DeletePostResult: ResolverTypeWrapper<Omit<DeletePostResult, 'record'> & { record?: Maybe<ResolversTypes['Record']> }>;
  DeleteRecordInput: DeleteRecordInput;
  DeleteRecordResult: ResolverTypeWrapper<Omit<DeleteRecordResult, 'user'> & { user?: Maybe<ResolversTypes['User']> }>;
  RenameCategoryInput: RenameCategoryInput;
  RenameCategoryResult: ResolverTypeWrapper<Omit<RenameCategoryResult, 'category'> & { category: ResolversTypes['Category'] }>;
  UpdateCategoryOrderInput: UpdateCategoryOrderInput;
  UpdateCategoryOrderResult: ResolverTypeWrapper<Omit<UpdateCategoryOrderResult, 'categories'> & { categories: Array<ResolversTypes['Category']> }>;
  UpdateRecordCategoryIdInput: UpdateRecordCategoryIdInput;
  UpdateRecordCategoryIdResult: ResolverTypeWrapper<Omit<UpdateRecordCategoryIdResult, 'record'> & { record: ResolversTypes['Record'] }>;
  UpdateRecordRatingInput: UpdateRecordRatingInput;
  UpdateRecordRatingResult: ResolverTypeWrapper<Omit<UpdateRecordRatingResult, 'record'> & { record: ResolversTypes['Record'] }>;
  UpdateRecordTitleInput: UpdateRecordTitleInput;
  UpdateRecordTitleResult: ResolverTypeWrapper<Omit<UpdateRecordTitleResult, 'record'> & { record: ResolversTypes['Record'] }>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Category: CategoryModel;
  ID: Scalars['ID']['output'];
  String: Scalars['String']['output'];
  Post: HistoryModel;
  Boolean: Scalars['Boolean']['output'];
  Float: Scalars['Float']['output'];
  PostConnection: Omit<PostConnection, 'nodes'> & { nodes: Array<ResolversParentTypes['Post']> };
  Record: RecordModel;
  Int: Scalars['Int']['output'];
  RecordConnection: Omit<RecordConnection, 'nodes'> & { nodes: Array<ResolversParentTypes['Record']> };
  User: UserModel;
  RecordFilters: RecordFilters;
  RecordFilter: RecordFilter;
  RecordFilterItem: RecordFilterItem;
  Work: WorkModel;
  Episode: EpisodeModel;
  WorkMetadata: WorkMetadata;
  WorkSchedule: WorkSchedule;
  GraphQLTimestamp: Scalars['GraphQLTimestamp']['output'];
  Node: ResolversInterfaceTypes<ResolversParentTypes>['Node'];
  Query: CodegenRecord<PropertyKey, never>;
  CuratedList: CuratedListMetadataModel;
  CuratedListWorkConnection: Omit<CuratedListWorkConnection, 'edges'> & { edges?: Maybe<Array<Maybe<ResolversParentTypes['CuratedListWorkEdge']>>> };
  CuratedListWorkEdge: Omit<CuratedListWorkEdge, 'node'> & { node?: Maybe<ResolversParentTypes['Work']> };
  SearchWorksResult: Omit<SearchWorksResult, 'edges'> & { edges: Array<ResolversParentTypes['SearchWorksResultEdge']> };
  SearchWorksResultEdge: Omit<SearchWorksResultEdge, 'node'> & { node: ResolversParentTypes['Work'] };
  TablePeriod: PeriodModel;
  TablePeriodItem: Omit<TablePeriodItem, 'work' | 'record' | 'recommendations'> & { work: ResolversParentTypes['Work'], record?: Maybe<ResolversParentTypes['Record']>, recommendations?: Maybe<Array<ResolversParentTypes['Recommendation']>> };
  Recommendation: ResolversUnionTypes<ResolversParentTypes>['Recommendation'];
  RecommendationByCredit: Omit<RecommendationByCredit, 'credit' | 'related'> & { credit?: Maybe<ResolversParentTypes['Credit']>, related?: Maybe<Array<ResolversParentTypes['WorkCredit']>> };
  Credit: CreditModel;
  WorkCredit: WorkCreditModel;
  TablePeriodNotice: TablePeriodNotice;
  WorksChartItem: Omit<WorksChartItem, 'work'> & { work: ResolversParentTypes['Work'] };
  Mutation: CodegenRecord<PropertyKey, never>;
  CreateCategoryInput: CreateCategoryInput;
  CreateCategoryResult: Omit<CreateCategoryResult, 'category'> & { category: ResolversParentTypes['Category'] };
  CreatePostInput: CreatePostInput;
  CreatePostResult: Omit<CreatePostResult, 'post'> & { post: ResolversParentTypes['Post'] };
  CreateRecordInput: CreateRecordInput;
  CreateRecordResult: Omit<CreateRecordResult, 'record' | 'post'> & { record: ResolversParentTypes['Record'], post?: Maybe<ResolversParentTypes['Post']> };
  DeleteCategoryInput: DeleteCategoryInput;
  DeleteCategoryResult: Omit<DeleteCategoryResult, 'user'> & { user?: Maybe<ResolversParentTypes['User']> };
  DeletePostInput: DeletePostInput;
  DeletePostResult: Omit<DeletePostResult, 'record'> & { record?: Maybe<ResolversParentTypes['Record']> };
  DeleteRecordInput: DeleteRecordInput;
  DeleteRecordResult: Omit<DeleteRecordResult, 'user'> & { user?: Maybe<ResolversParentTypes['User']> };
  RenameCategoryInput: RenameCategoryInput;
  RenameCategoryResult: Omit<RenameCategoryResult, 'category'> & { category: ResolversParentTypes['Category'] };
  UpdateCategoryOrderInput: UpdateCategoryOrderInput;
  UpdateCategoryOrderResult: Omit<UpdateCategoryOrderResult, 'categories'> & { categories: Array<ResolversParentTypes['Category']> };
  UpdateRecordCategoryIdInput: UpdateRecordCategoryIdInput;
  UpdateRecordCategoryIdResult: Omit<UpdateRecordCategoryIdResult, 'record'> & { record: ResolversParentTypes['Record'] };
  UpdateRecordRatingInput: UpdateRecordRatingInput;
  UpdateRecordRatingResult: Omit<UpdateRecordRatingResult, 'record'> & { record: ResolversParentTypes['Record'] };
  UpdateRecordTitleInput: UpdateRecordTitleInput;
  UpdateRecordTitleResult: Omit<UpdateRecordTitleResult, 'record'> & { record: ResolversParentTypes['Record'] };
};

export type CategoryResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['Category'] = ResolversParentTypes['Category']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  databaseId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PostResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['Post'] = ResolversParentTypes['Post']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  databaseId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  record?: Resolver<Maybe<ResolversTypes['Record']>, ParentType, ContextType>;
  statusType?: Resolver<Maybe<ResolversTypes['StatusType']>, ParentType, ContextType>;
  status?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  comment?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  containsSpoiler?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  updatedAt?: Resolver<Maybe<ResolversTypes['GraphQLTimestamp']>, ParentType, ContextType>;
  rating?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  work?: Resolver<Maybe<ResolversTypes['Work']>, ParentType, ContextType>;
  episode?: Resolver<Maybe<ResolversTypes['Episode']>, ParentType, ContextType>;
  isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PostConnectionResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['PostConnection'] = ResolversParentTypes['PostConnection']> = {
  nodes?: Resolver<Array<ResolversTypes['Post']>, ParentType, ContextType>;
  hasMore?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
};

export type RecordResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['Record'] = ResolversParentTypes['Record']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  databaseId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  statusType?: Resolver<Maybe<ResolversTypes['StatusType']>, ParentType, ContextType>;
  status?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  work?: Resolver<Maybe<ResolversTypes['Work']>, ParentType, ContextType>;
  category?: Resolver<Maybe<ResolversTypes['Category']>, ParentType, ContextType>;
  updatedAt?: Resolver<Maybe<ResolversTypes['GraphQLTimestamp']>, ParentType, ContextType>;
  rating?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  hasNewerEpisode?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  posts?: Resolver<ResolversTypes['PostConnection'], ParentType, ContextType, Partial<RecordpostsArgs>>;
  isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RecordConnectionResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['RecordConnection'] = ResolversParentTypes['RecordConnection']> = {
  nodes?: Resolver<Array<ResolversTypes['Record']>, ParentType, ContextType>;
};

export type UserResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  databaseId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  joinedAt?: Resolver<Maybe<ResolversTypes['GraphQLTimestamp']>, ParentType, ContextType>;
  isTwitterConnected?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isCurrentUser?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  categories?: Resolver<Array<ResolversTypes['Category']>, ParentType, ContextType>;
  recordCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  postCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  posts?: Resolver<ResolversTypes['PostConnection'], ParentType, ContextType, Partial<UserpostsArgs>>;
  records?: Resolver<ResolversTypes['RecordConnection'], ParentType, ContextType, Partial<UserrecordsArgs>>;
  recordFilters?: Resolver<ResolversTypes['RecordFilters'], ParentType, ContextType, Partial<UserrecordFiltersArgs>>;
  isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RecordFiltersResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['RecordFilters'] = ResolversParentTypes['RecordFilters']> = {
  totalCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  filteredCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  statusType?: Resolver<ResolversTypes['RecordFilter'], ParentType, ContextType>;
  categoryId?: Resolver<ResolversTypes['RecordFilter'], ParentType, ContextType>;
};

export type RecordFilterResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['RecordFilter'] = ResolversParentTypes['RecordFilter']> = {
  allCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  items?: Resolver<Array<ResolversTypes['RecordFilterItem']>, ParentType, ContextType>;
};

export type RecordFilterItemResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['RecordFilterItem'] = ResolversParentTypes['RecordFilterItem']> = {
  key?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type WorkResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['Work'] = ResolversParentTypes['Work']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  databaseId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  imageUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  record?: Resolver<Maybe<ResolversTypes['Record']>, ParentType, ContextType>;
  recordCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  metadata?: Resolver<Maybe<ResolversTypes['WorkMetadata']>, ParentType, ContextType>;
  episodes?: Resolver<Maybe<Array<ResolversTypes['Episode']>>, ParentType, ContextType>;
  episode?: Resolver<Maybe<ResolversTypes['Episode']>, ParentType, ContextType, RequireFields<WorkepisodeArgs, 'episode'>>;
  posts?: Resolver<ResolversTypes['PostConnection'], ParentType, ContextType, Partial<WorkpostsArgs>>;
  isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type EpisodeResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['Episode'] = ResolversParentTypes['Episode']> = {
  number?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  postCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  userCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  suspendedUserCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type WorkMetadataResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['WorkMetadata'] = ResolversParentTypes['WorkMetadata']> = {
  periods?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  studioNames?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  source?: Resolver<Maybe<ResolversTypes['SourceType']>, ParentType, ContextType>;
  websiteUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  namuwikiUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  translatedJaWikipediaUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  annUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  durationMinutes?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  schedules?: Resolver<Maybe<Array<ResolversTypes['WorkSchedule']>>, ParentType, ContextType>;
};

export type WorkScheduleResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['WorkSchedule'] = ResolversParentTypes['WorkSchedule']> = {
  country?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  date?: Resolver<Maybe<ResolversTypes['GraphQLTimestamp']>, ParentType, ContextType>;
  datePrecision?: Resolver<Maybe<ResolversTypes['DatePrecision']>, ParentType, ContextType>;
  broadcasts?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
};

export interface GraphQLTimestampScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['GraphQLTimestamp'], any> {
  name: 'GraphQLTimestamp';
}

export type NodeResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['Node'] = ResolversParentTypes['Node']> = {
  resolveType: TypeResolveFn<'Category' | 'Post' | 'Record' | 'User' | 'Work', ParentType, ContextType>;
};

export type QueryResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  currentUser?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<QueryuserArgs, 'id'>>;
  userByName?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType, RequireFields<QueryuserByNameArgs, 'name'>>;
  timeline?: Resolver<Maybe<Array<Maybe<ResolversTypes['Post']>>>, ParentType, ContextType, Partial<QuerytimelineArgs>>;
  work?: Resolver<Maybe<ResolversTypes['Work']>, ParentType, ContextType, RequireFields<QueryworkArgs, 'id'>>;
  workByTitle?: Resolver<Maybe<ResolversTypes['Work']>, ParentType, ContextType, RequireFields<QueryworkByTitleArgs, 'title'>>;
  post?: Resolver<Maybe<ResolversTypes['Post']>, ParentType, ContextType, RequireFields<QuerypostArgs, 'id'>>;
  record?: Resolver<Maybe<ResolversTypes['Record']>, ParentType, ContextType, RequireFields<QueryrecordArgs, 'id'>>;
  curatedLists?: Resolver<Array<ResolversTypes['CuratedList']>, ParentType, ContextType>;
  curatedList?: Resolver<Maybe<ResolversTypes['CuratedList']>, ParentType, ContextType, RequireFields<QuerycuratedListArgs, 'id'>>;
  searchWorks?: Resolver<Maybe<ResolversTypes['SearchWorksResult']>, ParentType, ContextType, RequireFields<QuerysearchWorksArgs, 'query'>>;
  tablePeriod?: Resolver<Maybe<ResolversTypes['TablePeriod']>, ParentType, ContextType, RequireFields<QuerytablePeriodArgs, 'period'>>;
  currentTablePeriod?: Resolver<ResolversTypes['TablePeriod'], ParentType, ContextType>;
  tablePeriods?: Resolver<Array<ResolversTypes['TablePeriod']>, ParentType, ContextType>;
  tablePeriodNotice?: Resolver<Maybe<ResolversTypes['TablePeriodNotice']>, ParentType, ContextType>;
  weeklyWorksChart?: Resolver<Array<ResolversTypes['WorksChartItem']>, ParentType, ContextType, RequireFields<QueryweeklyWorksChartArgs, 'limit'>>;
};

export type CuratedListResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['CuratedList'] = ResolversParentTypes['CuratedList']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  works?: Resolver<Maybe<ResolversTypes['CuratedListWorkConnection']>, ParentType, ContextType>;
};

export type CuratedListWorkConnectionResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['CuratedListWorkConnection'] = ResolversParentTypes['CuratedListWorkConnection']> = {
  edges?: Resolver<Maybe<Array<Maybe<ResolversTypes['CuratedListWorkEdge']>>>, ParentType, ContextType>;
  totalCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type CuratedListWorkEdgeResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['CuratedListWorkEdge'] = ResolversParentTypes['CuratedListWorkEdge']> = {
  node?: Resolver<Maybe<ResolversTypes['Work']>, ParentType, ContextType>;
};

export type SearchWorksResultResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['SearchWorksResult'] = ResolversParentTypes['SearchWorksResult']> = {
  edges?: Resolver<Array<ResolversTypes['SearchWorksResultEdge']>, ParentType, ContextType>;
};

export type SearchWorksResultEdgeResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['SearchWorksResultEdge'] = ResolversParentTypes['SearchWorksResultEdge']> = {
  node?: Resolver<ResolversTypes['Work'], ParentType, ContextType>;
  recordCount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type TablePeriodResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['TablePeriod'] = ResolversParentTypes['TablePeriod']> = {
  period?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  year?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  month?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  isCurrent?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  isRecommendationEnabled?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  items?: Resolver<Array<ResolversTypes['TablePeriodItem']>, ParentType, ContextType, RequireFields<TablePerioditemsArgs, 'onlyAdded' | 'withRecommendations'>>;
};

export type TablePeriodItemResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['TablePeriodItem'] = ResolversParentTypes['TablePeriodItem']> = {
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  work?: Resolver<ResolversTypes['Work'], ParentType, ContextType>;
  record?: Resolver<Maybe<ResolversTypes['Record']>, ParentType, ContextType>;
  recommendations?: Resolver<Maybe<Array<ResolversTypes['Recommendation']>>, ParentType, ContextType>;
  recommendationScore?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type RecommendationResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['Recommendation'] = ResolversParentTypes['Recommendation']> = {
  resolveType: TypeResolveFn<'RecommendationByCredit', ParentType, ContextType>;
};

export type RecommendationByCreditResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['RecommendationByCredit'] = ResolversParentTypes['RecommendationByCredit']> = {
  credit?: Resolver<Maybe<ResolversTypes['Credit']>, ParentType, ContextType>;
  related?: Resolver<Maybe<Array<ResolversTypes['WorkCredit']>>, ParentType, ContextType>;
  score?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CreditResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['Credit'] = ResolversParentTypes['Credit']> = {
  type?: Resolver<Maybe<ResolversTypes['CreditType']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  personId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
};

export type WorkCreditResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['WorkCredit'] = ResolversParentTypes['WorkCredit']> = {
  workId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  workTitle?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['CreditType']>, ParentType, ContextType>;
};

export type TablePeriodNoticeResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['TablePeriodNotice'] = ResolversParentTypes['TablePeriodNotice']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  content?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  showUntil?: Resolver<Maybe<ResolversTypes['GraphQLTimestamp']>, ParentType, ContextType>;
};

export type WorksChartItemResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['WorksChartItem'] = ResolversParentTypes['WorksChartItem']> = {
  rank?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  work?: Resolver<ResolversTypes['Work'], ParentType, ContextType>;
  diff?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sign?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type MutationResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  _empty?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  createCategory?: Resolver<ResolversTypes['CreateCategoryResult'], ParentType, ContextType, RequireFields<MutationcreateCategoryArgs, 'input'>>;
  createPost?: Resolver<ResolversTypes['CreatePostResult'], ParentType, ContextType, RequireFields<MutationcreatePostArgs, 'input'>>;
  createRecord?: Resolver<ResolversTypes['CreateRecordResult'], ParentType, ContextType, RequireFields<MutationcreateRecordArgs, 'input'>>;
  deleteCategory?: Resolver<ResolversTypes['DeleteCategoryResult'], ParentType, ContextType, RequireFields<MutationdeleteCategoryArgs, 'input'>>;
  deletePost?: Resolver<ResolversTypes['DeletePostResult'], ParentType, ContextType, RequireFields<MutationdeletePostArgs, 'input'>>;
  deleteRecord?: Resolver<ResolversTypes['DeleteRecordResult'], ParentType, ContextType, RequireFields<MutationdeleteRecordArgs, 'input'>>;
  renameCategory?: Resolver<ResolversTypes['RenameCategoryResult'], ParentType, ContextType, RequireFields<MutationrenameCategoryArgs, 'input'>>;
  updateCategoryOrder?: Resolver<ResolversTypes['UpdateCategoryOrderResult'], ParentType, ContextType, RequireFields<MutationupdateCategoryOrderArgs, 'input'>>;
  updateRecordCategoryId?: Resolver<ResolversTypes['UpdateRecordCategoryIdResult'], ParentType, ContextType, RequireFields<MutationupdateRecordCategoryIdArgs, 'input'>>;
  updateRecordRating?: Resolver<ResolversTypes['UpdateRecordRatingResult'], ParentType, ContextType, RequireFields<MutationupdateRecordRatingArgs, 'input'>>;
  updateRecordTitle?: Resolver<ResolversTypes['UpdateRecordTitleResult'], ParentType, ContextType, RequireFields<MutationupdateRecordTitleArgs, 'input'>>;
};

export type CreateCategoryResultResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['CreateCategoryResult'] = ResolversParentTypes['CreateCategoryResult']> = {
  category?: Resolver<ResolversTypes['Category'], ParentType, ContextType>;
};

export type CreatePostResultResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['CreatePostResult'] = ResolversParentTypes['CreatePostResult']> = {
  post?: Resolver<ResolversTypes['Post'], ParentType, ContextType>;
};

export type CreateRecordResultResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['CreateRecordResult'] = ResolversParentTypes['CreateRecordResult']> = {
  record?: Resolver<ResolversTypes['Record'], ParentType, ContextType>;
  post?: Resolver<Maybe<ResolversTypes['Post']>, ParentType, ContextType>;
};

export type DeleteCategoryResultResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['DeleteCategoryResult'] = ResolversParentTypes['DeleteCategoryResult']> = {
  deleted?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
};

export type DeletePostResultResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['DeletePostResult'] = ResolversParentTypes['DeletePostResult']> = {
  deleted?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  record?: Resolver<Maybe<ResolversTypes['Record']>, ParentType, ContextType>;
};

export type DeleteRecordResultResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['DeleteRecordResult'] = ResolversParentTypes['DeleteRecordResult']> = {
  deleted?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
};

export type RenameCategoryResultResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['RenameCategoryResult'] = ResolversParentTypes['RenameCategoryResult']> = {
  category?: Resolver<ResolversTypes['Category'], ParentType, ContextType>;
};

export type UpdateCategoryOrderResultResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['UpdateCategoryOrderResult'] = ResolversParentTypes['UpdateCategoryOrderResult']> = {
  categories?: Resolver<Array<ResolversTypes['Category']>, ParentType, ContextType>;
};

export type UpdateRecordCategoryIdResultResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['UpdateRecordCategoryIdResult'] = ResolversParentTypes['UpdateRecordCategoryIdResult']> = {
  record?: Resolver<ResolversTypes['Record'], ParentType, ContextType>;
};

export type UpdateRecordRatingResultResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['UpdateRecordRatingResult'] = ResolversParentTypes['UpdateRecordRatingResult']> = {
  record?: Resolver<ResolversTypes['Record'], ParentType, ContextType>;
};

export type UpdateRecordTitleResultResolvers<ContextType = MercuriusContext, ParentType extends ResolversParentTypes['UpdateRecordTitleResult'] = ResolversParentTypes['UpdateRecordTitleResult']> = {
  record?: Resolver<ResolversTypes['Record'], ParentType, ContextType>;
};

export type Resolvers<ContextType = MercuriusContext> = {
  Category?: CategoryResolvers<ContextType>;
  Post?: PostResolvers<ContextType>;
  PostConnection?: PostConnectionResolvers<ContextType>;
  Record?: RecordResolvers<ContextType>;
  RecordConnection?: RecordConnectionResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
  RecordFilters?: RecordFiltersResolvers<ContextType>;
  RecordFilter?: RecordFilterResolvers<ContextType>;
  RecordFilterItem?: RecordFilterItemResolvers<ContextType>;
  Work?: WorkResolvers<ContextType>;
  Episode?: EpisodeResolvers<ContextType>;
  WorkMetadata?: WorkMetadataResolvers<ContextType>;
  WorkSchedule?: WorkScheduleResolvers<ContextType>;
  GraphQLTimestamp?: GraphQLScalarType;
  Node?: NodeResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  CuratedList?: CuratedListResolvers<ContextType>;
  CuratedListWorkConnection?: CuratedListWorkConnectionResolvers<ContextType>;
  CuratedListWorkEdge?: CuratedListWorkEdgeResolvers<ContextType>;
  SearchWorksResult?: SearchWorksResultResolvers<ContextType>;
  SearchWorksResultEdge?: SearchWorksResultEdgeResolvers<ContextType>;
  TablePeriod?: TablePeriodResolvers<ContextType>;
  TablePeriodItem?: TablePeriodItemResolvers<ContextType>;
  Recommendation?: RecommendationResolvers<ContextType>;
  RecommendationByCredit?: RecommendationByCreditResolvers<ContextType>;
  Credit?: CreditResolvers<ContextType>;
  WorkCredit?: WorkCreditResolvers<ContextType>;
  TablePeriodNotice?: TablePeriodNoticeResolvers<ContextType>;
  WorksChartItem?: WorksChartItemResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  CreateCategoryResult?: CreateCategoryResultResolvers<ContextType>;
  CreatePostResult?: CreatePostResultResolvers<ContextType>;
  CreateRecordResult?: CreateRecordResultResolvers<ContextType>;
  DeleteCategoryResult?: DeleteCategoryResultResolvers<ContextType>;
  DeletePostResult?: DeletePostResultResolvers<ContextType>;
  DeleteRecordResult?: DeleteRecordResultResolvers<ContextType>;
  RenameCategoryResult?: RenameCategoryResultResolvers<ContextType>;
  UpdateCategoryOrderResult?: UpdateCategoryOrderResultResolvers<ContextType>;
  UpdateRecordCategoryIdResult?: UpdateRecordCategoryIdResultResolvers<ContextType>;
  UpdateRecordRatingResult?: UpdateRecordRatingResultResolvers<ContextType>;
  UpdateRecordTitleResult?: UpdateRecordTitleResultResolvers<ContextType>;
};

