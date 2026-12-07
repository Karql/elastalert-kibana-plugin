FROM docker.elastic.co/kibana/kibana:9.4.9

COPY ./plugins/elastalertKibanaPlugin-9.4.9.zip plugins/
RUN ./bin/kibana-plugin install file:////usr/share/kibana/plugins/elastalertKibanaPlugin-9.4.9.zip
