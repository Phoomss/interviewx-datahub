import { PrismaClient, AuthenticClass, AuthenticTrack, AuthenticSourceVerificationStatus, AuthenticRecordReviewStatus, AuthenticVersionStatus, AuthenticDomainCategory } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

const AUTHENTIC_ROOT = path.resolve(__dirname, '../../../data/authentic');
const PROCESSED_TRACK_A = path.join(AUTHENTIC_ROOT, 'processed', 'track_a_commercial');
const MANIFESTS_DIR = path.join(AUTHENTIC_ROOT, 'manifests');
const CHECKSUMS_PATH = path.join(AUTHENTIC_ROOT, 'checksums', 'sha256_manifest.json');
const SOFTWARE_IT_OUT_JSONL = path.join(AUTHENTIC_ROOT, 'processed', 'software_it_authentic_track_a.jsonl');

const SW_IT_EN_REGEX =
  /\b(software|developer|programmer|web developer|front[- ]?end|back[- ]?end|full[- ]?stack|quality assurance|software tester|qa analyst|devops|database|postgresql|sql|rest api|graphql|javascript|typescript|python|react|node\.?js|docker|kubernetes|cybersecurity|information security|cloud engineer|systems analyst|network administrator|computer systems|computer science|ui\/ux|git|ci\/cd|unit test|integration test|debugging|agile|scrum|api design|microservices)\b/i;

const SW_IT_TH_REGEX =
  /(ดิจิทัล|ซอฟต์แวร์|เทคโนโลยีสารสนเทศ|คอมพิวเตอร์|โปรแกรม|เว็บไซต์|ฐานข้อมูล|เครือข่าย|ความปลอดภัยไซเบอร์|นักพัฒนา|ทดสอบซอฟต์แวร์|สารสนเทศ|DIGITAL|ICT|SOFTWARE|PROGRAMM)/i;

function isSoftwareItRecord(rec: any, fileName: string): boolean {
  const sourceId = String(rec.source_id || '');

  // All 4 official Track A Class C structured interviewing & rubric guides apply directly to Software & IT interviewing
  if (
    sourceId === 'SRC-C-OPM-SI-MOSAIC' ||
    sourceId === 'SRC-C-UK-SP' ||
    sourceId === 'SRC-C-VA-PBI' ||
    sourceId === 'SRC-C-ILR-SPK'
  ) {
    return true;
  }

  const nf = (rec.normalized_fields || {}) as Record<string, any>;
  const title = String(rec.original_title || '');
  const text = String(rec.original_text || '');

  // O*NET 31.0: SOC 15-12xx (Computer Occupations) & 15-2051 (Data Scientists)
  if (sourceId === 'SRC-A-ONET-31') {
    const soc = String(nf.onet_soc_code || '');
    if (soc.startsWith('15-12') || soc.startsWith('15-205')) {
      return true;
    }
    if (fileName.includes('competency_elements')) {
      return SW_IT_EN_REGEX.test(`${title} ${text}`) || /\b(programming|systems analysis|systems evaluation|troubleshooting|complex problem solving|critical thinking|technology design|quality control analysis|operations analysis)\b/i.test(title);
    }
    return false;
  }

  // ESCO v1.2.1: ISCO-08 group 25 (ICT Professionals) or explicit Software/IT occupations & skills
  if (sourceId === 'SRC-A-ESCO-121-API') {
    const code = String(nf.isco_code || nf.code || '');
    if (code.startsWith('25') || code.startsWith('35')) {
      return true;
    }
    return SW_IT_EN_REGEX.test(title);
  }

  // TPQI Thailand Official Standards: Digital / Software / IT / Computer sectors
  if (sourceId === 'SRC-A-TPQI-DATAGO-QUAL') {
    const sector = `${nf.standard_group_code || ''} ${nf.tier1_sector_th || ''} ${nf.tier2_branch_th || ''} ${nf.tier3_occupation_th || ''} ${title}`;
    return SW_IT_TH_REGEX.test(sector);
  }

  return false;
}

async function main() {
  console.log('=== Importing REAL Verified Track A Authentic Software & IT Records into PostgreSQL ===');

  if (!fs.existsSync(PROCESSED_TRACK_A)) {
    throw new Error(`Processed Track A folder not found: ${PROCESSED_TRACK_A}. Run data/authentic/scripts/run_pipeline.py first.`);
  }

  const inventoryRaw = JSON.parse(fs.readFileSync(path.join(MANIFESTS_DIR, 'source_inventory.json'), 'utf-8'));
  const inventorySources: any[] = Array.isArray(inventoryRaw) ? inventoryRaw : inventoryRaw.sources || [];
  const checksumRaw = JSON.parse(fs.readFileSync(CHECKSUMS_PATH, 'utf-8'));
  const checksumFiles: any[] = checksumRaw.files || [];

  const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } });

  // 1. Upsert AuthenticDataset container (Track A Commercial-Safe Software & IT)
  const dataset = await prisma.authenticDataset.upsert({
    where: { slug: 'software-it-authentic-track-a' },
    update: {
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      commercialAllowed: true,
      currentVersion: 'v1.0.0-software-it',
    },
    create: {
      slug: 'software-it-authentic-track-a',
      name: 'InterviewX Software & IT Authentic Dataset (Track A Commercial-Safe)',
      description:
        'Verified authentic Track A commercial-safe records filtered for Software & IT roles (O*NET 31.0 SOC 15-12xx, ESCO v1.2.1 ICT/Software, TPQI Thailand Digital/IT Standards) plus official structured interview & rubric frameworks (U.S. OPM, UK Civil Service Success Profiles, U.S. VA PBI, U.S. ILR).',
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      domainCategory: AuthenticDomainCategory.OCCUPATIONAL,
      commercialAllowed: true,
      currentVersion: 'v1.0.0-software-it',
      createdById: adminUser?.id ?? null,
    },
  });

  // 2. Register the 7 verified downloadable Track A AuthenticDatasetSources
  const approvedTrackASourceIds = new Set([
    'SRC-A-ONET-31',
    'SRC-A-ESCO-121-API',
    'SRC-A-TPQI-DATAGO-QUAL',
    'SRC-C-OPM-SI-MOSAIC',
    'SRC-C-VA-PBI',
    'SRC-C-UK-SP',
    'SRC-C-ILR-SPK',
  ]);

  const sourceIdToUuid = new Map<string, string>();
  for (const src of inventorySources) {
    if (!approvedTrackASourceIds.has(src.source_id)) continue;
    const authClass = src.authenticity_type === 'C' ? AuthenticClass.C : AuthenticClass.A;
    const row = await prisma.authenticDatasetSource.upsert({
      where: { sourceId: src.source_id },
      update: {
        verificationStatus: AuthenticSourceVerificationStatus.VERIFIED_APPROVED,
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        licenseAllowsCommercial: true,
        projectCommercialApproved: true,
        commercialAllowed: true,
      },
      create: {
        datasetId: dataset.id,
        sourceId: src.source_id,
        sourceName: src.source_name,
        sourceUrl: src.source_url,
        originalFileName: Array.isArray(src.original_file_names)
          ? src.original_file_names.join(', ')
          : String(src.original_file_name || src.source_id),
        publicationOrUpdateDate: String(src.publication_or_update_date || '2026'),
        collectionDate: new Date(src.collection_date || '2026-12-13'),
        license: String(src.license || 'Verified Open License'),
        licenseUrl: src.license_url || null,
        attributionRequirement: String(src.attribution_requirement || 'Attribution required per official source license.'),
        modificationRequirement: String(src.modification_requirement || 'Preserve verbatim raw artifacts.'),
        language: String(src.language || 'en'),
        dataCollectionMethod: String(src.data_collection_method || 'Official direct download via collect.py'),
        authenticityType: authClass,
        humanGeneratedOrOfficial: String(src.human_generated_or_official || 'Official government/standards agency publication'),
        verificationStatus: AuthenticSourceVerificationStatus.VERIFIED_APPROVED,
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        licenseAllowsCommercial: true,
        projectCommercialApproved: true,
        commercialAllowed: true,
        domainScope: String(src.domain_scope || 'software_it_occupational_and_interview_standards'),
        interviewxCategories: src.interviewx_categories || ['software_it', 'interview_standards'],
        notes: src.notes || null,
      },
    });
    sourceIdToUuid.set(src.source_id, row.id);
  }

  // 3. Upsert AuthenticRawArtifact entries matching SHA-256 manifest
  const shaToArtifactId = new Map<string, string>();
  const sourceFallbackArtifactId = new Map<string, string>();

  const pathToSourceId = (relPath: string): string | null => {
    const p = relPath.replace(/\\/g, '/').toLowerCase();
    if (p.includes('onet_31_0')) return 'SRC-A-ONET-31';
    if (p.includes('esco')) return 'SRC-A-ESCO-121-API';
    if (p.includes('tpqi')) return 'SRC-A-TPQI-DATAGO-QUAL';
    if (p.includes('opm')) return 'SRC-C-OPM-SI-MOSAIC';
    if (p.includes('va_pbi')) return 'SRC-C-VA-PBI';
    if (p.includes('uk_success')) return 'SRC-C-UK-SP';
    if (p.includes('ilr')) return 'SRC-C-ILR-SPK';
    return null;
  };

  for (const f of checksumFiles) {
    const relPath = String(f.relative_path || f.path || '').replace(/\\/g, '/');
    const srcId = pathToSourceId(relPath);
    if (!srcId || !sourceIdToUuid.has(srcId)) continue;
    const sourceUuid = sourceIdToUuid.get(srcId)!;
    const objectKey = `authentic/track-a/${relPath}`;
    const art = await prisma.authenticRawArtifact.upsert({
      where: { s3ObjectKey: objectKey },
      update: {
        sha256: f.sha256,
        sizeBytes: BigInt(f.size_bytes || 0),
      },
      create: {
        sourceRefId: sourceUuid,
        originalFileName: path.basename(relPath),
        s3Bucket: 'authentic-raw-commercial',
        s3ObjectKey: objectKey,
        sizeBytes: BigInt(f.size_bytes || 0),
        sha256: f.sha256,
        isImmutable: true,
        httpReceipt: { verified_by: 'checksums.py', relative_path: relPath },
      },
    });
    shaToArtifactId.set(f.sha256, art.id);
    if (!sourceFallbackArtifactId.has(srcId)) {
      sourceFallbackArtifactId.set(srcId, art.id);
    }
  }

  // 4. Filter Track A processed JSONL files for Software & IT + Official Interview Frameworks
  const jsonlFiles = fs.readdirSync(PROCESSED_TRACK_A).filter((f) => f.endsWith('.jsonl')).sort();
  const filteredRecords: any[] = [];
  const countsBySource: Record<string, number> = {};
  const outLines: string[] = [];

  for (const fileName of jsonlFiles) {
    const fullPath = path.join(PROCESSED_TRACK_A, fileName);
    const content = fs.readFileSync(fullPath, 'utf-8');
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const rec = JSON.parse(trimmed);
      if (!isSoftwareItRecord(rec, fileName)) continue;

      const sourceUuid = sourceIdToUuid.get(rec.source_id);
      const artifactId = shaToArtifactId.get(rec.raw_file_sha256) || sourceFallbackArtifactId.get(rec.source_id);
      if (!sourceUuid || !artifactId) continue;

      filteredRecords.push({
        recordId: rec.record_id,
        sourceRefId: sourceUuid,
        rawArtifactId: artifactId,
        recordType: rec.record_type,
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        commercialAllowed: true,
        domainScope: `software_it:${rec.domain_scope}`,
        originalLanguage: rec.original_language || rec.language || 'en',
        originalTitle: rec.original_title || null,
        originalText: rec.original_text,
        originalRecordRef: rec.original_record_ref,
        rawFileSha256: rec.raw_file_sha256,
        normalizedFields: rec.normalized_fields || {},
        reviewStatus: AuthenticRecordReviewStatus.PENDING_REVIEW, // Never auto-approve!
      });
      countsBySource[rec.source_id] = (countsBySource[rec.source_id] || 0) + 1;
      outLines.push(trimmed);
    }
  }

  // Write filtered authentic JSONL artifact for reproducible inspection & export
  fs.writeFileSync(SOFTWARE_IT_OUT_JSONL, outLines.join('\n') + '\n', 'utf-8');
  const merkleSha = crypto.createHash('sha256').update(outLines.join('\n')).digest('hex');

  // 5. Batch-insert into authentic_dataset_records (idempotent via skipDuplicates)
  let totalInserted = 0;
  const BATCH_SIZE = 500;
  for (let i = 0; i < filteredRecords.length; i += BATCH_SIZE) {
    const batch = filteredRecords.slice(i, i + BATCH_SIZE);
    const res = await prisma.authenticDatasetRecord.createMany({
      data: batch,
      skipDuplicates: true,
    });
    totalInserted += res.count;
  }

  // 6. Upsert AuthenticDatasetVersion (PENDING_APPROVAL, never auto-frozen!)
  await prisma.authenticDatasetVersion.upsert({
    where: {
      datasetId_versionTag: {
        datasetId: dataset.id,
        versionTag: 'v1.0.0-software-it',
      },
    },
    update: {
      recordCount: filteredRecords.length,
      contentMerkleSha256: merkleSha,
      manifestSnapshotJson: {
        filter: 'Software & IT (O*NET 15-12xx, ESCO ICT/Software, TPQI Thai Digital/IT) + Official Interview Frameworks (OPM, UK SP, VA PBI, ILR)',
        countsBySource,
        exportedJsonl: 'data/authentic/processed/software_it_authentic_track_a.jsonl',
      },
    },
    create: {
      datasetId: dataset.id,
      versionTag: 'v1.0.0-software-it',
      status: AuthenticVersionStatus.PENDING_APPROVAL,
      schemaVersion: '1.0.0',
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      commercialAllowed: true,
      recordCount: filteredRecords.length,
      quarantinedRecordCount: 0,
      criticalValidationErrors: 0,
      contentMerkleSha256: merkleSha,
      isFrozen: false,
      manifestSnapshotJson: {
        filter: 'Software & IT (O*NET 15-12xx, ESCO ICT/Software, TPQI Thai Digital/IT) + Official Interview Frameworks (OPM, UK SP, VA PBI, ILR)',
        countsBySource,
        exportedJsonl: 'data/authentic/processed/software_it_authentic_track_a.jsonl',
      },
    },
  });

  const dbTotal = await prisma.authenticDatasetRecord.count();
  console.log('=== Software & IT Authentic Import Summary ===');
  console.log('Filtered authentic records:', filteredRecords.length);
  console.log('Newly inserted this run:', totalInserted);
  console.log('Total authentic_dataset_records in PostgreSQL:', dbTotal);
  console.log('Breakdown by source:', JSON.stringify(countsBySource, null, 2));
  console.log('Saved filtered authentic JSONL:', SOFTWARE_IT_OUT_JSONL);
  console.log('Content SHA-256:', merkleSha);
}

main()
  .catch((err) => {
    console.error('Authentic import failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
