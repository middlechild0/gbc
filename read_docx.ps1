[xml]$doc = Get-Content 'docx_extracted\word\document.xml'
$nsmgr = New-Object System.Xml.XmlNamespaceManager($doc.NameTable)
$nsmgr.AddNamespace("w", "http://schemas.openxmlformats.org/wordprocessingml/2006/main")
$paragraphs = $doc.SelectNodes("//w:p", $nsmgr)
foreach ($p in $paragraphs) {
    $texts = $p.SelectNodes(".//w:t", $nsmgr)
    $line = ""
    foreach ($t in $texts) {
        $line += $t.InnerText
    }
    if ($line.Trim() -ne "") {
        Write-Output $line
    }
}
